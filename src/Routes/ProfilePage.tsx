import { useState, useEffect } from "react";
import { useUser, useAuth } from "@clerk/clerk-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/config/firebase-config";
import { toast } from "sonner";
import { Loader, Phone, MapPin, Linkedin, Github, Globe, Edit2, Save, Plus, Trash2, Briefcase, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Headings } from "@/components/Headings";
import Containers from "@/components/Containers";
import { DemoDataSeeder } from "@/components/DemoDataSeeder";

interface UserProfile {
  bio: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  skills: string[];
  experience: {
    id: string;
    role: string;
    company: string;
    duration: string;
    description: string;
  }[];
  education: {
    id: string;
    degree: string;
    school: string;
    year: string;
  }[];
}

const initialProfile: UserProfile = {
  bio: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  skills: [],
  experience: [],
  education: []
};

const ProfilePage = () => {
  const { user } = useUser();
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;
      try {
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile({ ...initialProfile, ...docSnap.data() as UserProfile });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const handleSave = async () => {
    if (!userId) return;
    setIsSaving(true);
    try {
      const docRef = doc(db, "users", userId);
      await setDoc(docRef, profile, { merge: true });
      toast.success("Profile updated successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setProfile(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
  };

  const addExperience = () => {
    setProfile(prev => ({
      ...prev,
      experience: [...prev.experience, { id: Date.now().toString(), role: "", company: "", duration: "", description: "" }]
    }));
  };

  const removeExperience = (id: string) => {
    setProfile(prev => ({ ...prev, experience: prev.experience.filter(e => e.id !== id) }));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      experience: prev.experience.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const addEducation = () => {
    setProfile(prev => ({
      ...prev,
      education: [...prev.education, { id: Date.now().toString(), degree: "", school: "", year: "" }]
    }));
  };

  const removeEducation = (id: string) => {
    setProfile(prev => ({ ...prev, education: prev.education.filter(e => e.id !== id) }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader className="animate-spin" /></div>;
  }

  return (
    <div className="py-12 bg-background min-h-screen">
      <Containers>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <Headings title="My Profile" description="Manage your professional identity and portfolio." />
          <Button onClick={() => isEditing ? handleSave() : setIsEditing(true)} disabled={isSaving}>
            {isSaving ? <Loader className="animate-spin mr-2 h-4 w-4" /> : isEditing ? <Save className="mr-2 h-4 w-4" /> : <Edit2 className="mr-2 h-4 w-4" />}
            {isEditing ? "Save Changes" : "Edit Profile"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Basic Info */}
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <div className="w-32 h-32 mb-4 rounded-full overflow-hidden border-4 border-primary/10">
                  <img 
                    src={user?.imageUrl} 
                    alt={user?.fullName || "User"} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="text-2xl font-bold">{user?.fullName}</h2>
                <p className="text-muted-foreground mb-4">{user?.primaryEmailAddress?.emailAddress}</p>
                
                {isEditing ? (
                  <Textarea 
                    placeholder="Write a short bio..." 
                    value={profile.bio} 
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    className="mb-4"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground mb-6">{profile.bio || "No bio added yet."}</p>
                )}

                <div className="w-full space-y-3 text-left">
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {isEditing ? (
                      <Input 
                        placeholder="Phone" 
                        value={profile.phone} 
                        onChange={(e) => setProfile({...profile, phone: e.target.value})} 
                        className="h-8"
                      />
                    ) : (
                      <span>{profile.phone || "Not provided"}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    {isEditing ? (
                      <Input 
                        placeholder="Location" 
                        value={profile.location} 
                        onChange={(e) => setProfile({...profile, location: e.target.value})} 
                        className="h-8"
                      />
                    ) : (
                      <span>{profile.location || "Not provided"}</span>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="w-full space-y-3">
                  <h3 className="font-semibold text-left text-sm mb-2">Social Links</h3>
                  <div className="flex items-center gap-3 text-sm">
                    <Linkedin className="w-4 h-4 text-blue-600" />
                    {isEditing ? (
                      <Input 
                        placeholder="LinkedIn URL" 
                        value={profile.linkedin} 
                        onChange={(e) => setProfile({...profile, linkedin: e.target.value})} 
                        className="h-8"
                      />
                    ) : (
                      profile.linkedin ? <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:underline truncate">{profile.linkedin}</a> : <span className="text-muted-foreground">Not added</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Github className="w-4 h-4" />
                    {isEditing ? (
                      <Input 
                        placeholder="GitHub URL" 
                        value={profile.github} 
                        onChange={(e) => setProfile({...profile, github: e.target.value})} 
                        className="h-8"
                      />
                    ) : (
                      profile.github ? <a href={profile.github} target="_blank" rel="noreferrer" className="hover:underline truncate">{profile.github}</a> : <span className="text-muted-foreground">Not added</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="w-4 h-4 text-green-600" />
                    {isEditing ? (
                      <Input 
                        placeholder="Portfolio URL" 
                        value={profile.portfolio} 
                        onChange={(e) => setProfile({...profile, portfolio: e.target.value})} 
                        className="h-8"
                      />
                    ) : (
                      profile.portfolio ? <a href={profile.portfolio} target="_blank" rel="noreferrer" className="hover:underline truncate">{profile.portfolio}</a> : <span className="text-muted-foreground">Not added</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {profile.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {skill}
                      {isEditing && (
                        <button onClick={() => removeSkill(skill)} className="ml-2 hover:text-red-500">
                          &times;
                        </button>
                      )}
                    </Badge>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add skill..." 
                      value={newSkill} 
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                    />
                    <Button size="icon" onClick={handleAddSkill}><Plus className="w-4 h-4" /></Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Experience & Education */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="experience" className="w-full">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
              </TabsList>
              
              <TabsContent value="experience" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-primary" />
                      <CardTitle>Work Experience</CardTitle>
                    </div>
                    {isEditing && (
                      <Button size="sm" variant="outline" onClick={addExperience}>
                        <Plus className="w-4 h-4 mr-2" /> Add
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {profile.experience.length === 0 && <p className="text-muted-foreground text-center py-4">No experience added yet.</p>}
                    {profile.experience.map((exp) => (
                      <div key={exp.id} className="relative border-l-2 border-muted pl-6 pb-6 last:pb-0">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary" />
                        {isEditing ? (
                          <div className="space-y-3 bg-muted/30 p-4 rounded-md">
                            <div className="grid grid-cols-2 gap-4">
                              <Input placeholder="Role" value={exp.role} onChange={(e) => updateExperience(exp.id, 'role', e.target.value)} />
                              <Input placeholder="Company" value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} />
                            </div>
                            <Input placeholder="Duration (e.g. 2020 - Present)" value={exp.duration} onChange={(e) => updateExperience(exp.id, 'duration', e.target.value)} />
                            <Textarea placeholder="Description" value={exp.description} onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} />
                            <Button size="sm" variant="destructive" onClick={() => removeExperience(exp.id)}><Trash2 className="w-4 h-4 mr-2" /> Remove</Button>
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-lg">{exp.role}</h3>
                            <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
                              <span className="font-medium text-foreground">{exp.company}</span>
                              <span>{exp.duration}</span>
                            </div>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{exp.description}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="education" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-primary" />
                      <CardTitle>Education</CardTitle>
                    </div>
                    {isEditing && (
                      <Button size="sm" variant="outline" onClick={addEducation}>
                        <Plus className="w-4 h-4 mr-2" /> Add
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {profile.education.length === 0 && <p className="text-muted-foreground text-center py-4">No education added yet.</p>}
                    {profile.education.map((edu) => (
                      <div key={edu.id} className="relative border-l-2 border-muted pl-6 pb-6 last:pb-0">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary" />
                        {isEditing ? (
                          <div className="space-y-3 bg-muted/30 p-4 rounded-md">
                            <Input placeholder="Degree" value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} />
                            <div className="grid grid-cols-2 gap-4">
                              <Input placeholder="School/University" value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} />
                              <Input placeholder="Year" value={edu.year} onChange={(e) => updateEducation(edu.id, 'year', e.target.value)} />
                            </div>
                            <Button size="sm" variant="destructive" onClick={() => removeEducation(edu.id)}><Trash2 className="w-4 h-4 mr-2" /> Remove</Button>
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-lg">{edu.degree}</h3>
                            <div className="flex justify-between items-center text-sm text-muted-foreground">
                              <span className="font-medium text-foreground">{edu.school}</span>
                              <span>{edu.year}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <DemoDataSeeder />
      </Containers>
    </div>
  );
};

export default ProfilePage;
