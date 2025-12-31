import { useState } from "react";
import { generateAIResponse } from "@/scripts";
import { toast } from "sonner";
import { Loader, Map, BookOpen, Target, BrainCircuit, Send, User, Bot, RefreshCw, CheckCircle, XCircle } from "lucide-react";
import Containers from "@/components/Containers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Headings } from "@/components/Headings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { predictCareerPath, CareerGuidanceResult } from "@/services/careerPredictor";

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

const CareerGuidancePage = () => {
  const [formData, setFormData] = useState({
    currentRole: "",
    skills: "",
    experience: "",
    goals: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CareerGuidanceResult | null>(null);
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData({
      currentRole: "",
      skills: "",
      experience: "",
      goals: ""
    });
    setResult(null);
    setChatHistory([]);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput("");
    
    // Optimistically update UI
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: userMessage }];
    setChatHistory(newHistory);
    setIsChatLoading(true);

    try {
      const prompt = `
        ACT AS: Career Counselor.
        CONTEXT: User is asking about career guidance.
        
        CHAT HISTORY:
        ${newHistory.map(msg => `${msg.role.toUpperCase()}: ${msg.content}`).join("\n")}
        
        USER: ${userMessage}
        
        Respond helpfully, concisely, and professionally.
      `;

      // Use 'flash' for real-time chat feel (default)
      const responseText = await generateAIResponse(prompt, { modelType: 'flash' });
      setChatHistory(prev => [...prev, { role: 'model', content: responseText }]);
    } catch (error) {
      console.error("Chat Error:", error);
      toast.error("Failed to send message");
    } finally {
      setIsChatLoading(false);
    }
  };

  const generateGuidance = async () => {
    if (!formData.currentRole || !formData.skills) {
      toast.error("Please fill in your current role and skills");
      return;
    }

    setIsLoading(true);
    try {
      const skillsArray = formData.skills.split(",").map(s => s.trim());
      const result = await predictCareerPath(
        skillsArray,
        formData.experience,
        formData.goals // Using goals as personality text for now
      );
      
      setResult(result);
      toast.success("Career guidance generated!");
    } catch (error) {
      console.error("Career Guidance Error:", error);
      toast.error("Failed to generate guidance", {
        description: error instanceof Error ? error.message : "Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-12 min-h-screen bg-background">
      <Containers>
        <Headings 
          title="Career Guidance & Self-Reflection" 
          description="AI-powered career pathing and personalized learning roadmap."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Input Form */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Your Profile</CardTitle>
                <CardDescription>Tell us about your current professional status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current Role</label>
                  <Input name="currentRole" value={formData.currentRole} onChange={handleInputChange} placeholder="e.g. Junior Developer" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Skills (comma separated)</label>
                  <Textarea name="skills" value={formData.skills} onChange={handleInputChange} placeholder="e.g. React, TypeScript, Node.js" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Years of Experience</label>
                  <Input name="experience" value={formData.experience} onChange={handleInputChange} placeholder="e.g. 2 years" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Career Goals (Optional)</label>
                  <Textarea name="goals" value={formData.goals} onChange={handleInputChange} placeholder="e.g. Become a Tech Lead" />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button onClick={generateGuidance} disabled={isLoading} className="flex-1">
                    {isLoading ? (
                      <>
                        <Loader className="mr-2 h-4 w-4 animate-spin" /> Generating...
                      </>
                    ) : (
                      <>
                        <Map className="mr-2 h-4 w-4" /> Generate Path
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleReset} disabled={isLoading}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-8 space-y-6">
            {result ? (
              <>
                {/* Next Roles */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" /> Recommended Next Roles
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    {result.next_roles.map((role, idx) => (
                      <div key={idx} className="p-4 border rounded-lg bg-card hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-lg">{role.role}</h4>
                          <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                            {role.match_percentage}% Match
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{role.reasoning}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Skill Gap */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BrainCircuit className="h-5 w-5 text-primary" /> Skill Gap Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-4 border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10 rounded-lg">
                        <h4 className="font-semibold mb-3 text-sm text-red-700 dark:text-red-400 flex items-center gap-2">
                          <XCircle className="h-4 w-4" /> Missing Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.skill_gap_analysis.missing_skills.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-white dark:bg-black/20 rounded text-xs border border-red-100 dark:border-red-800 text-red-600 dark:text-red-300">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="p-4 border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/10 rounded-lg">
                        <h4 className="font-semibold mb-3 text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" /> Recommended to Learn
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.skill_gap_analysis.recommended_skills.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-white dark:bg-black/20 rounded text-xs border border-green-100 dark:border-green-800 text-green-600 dark:text-green-300">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Learning Path */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" /> Learning Roadmap
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative border-l border-muted ml-4 space-y-8">
                      {result.learning_path.map((step, idx) => (
                        <div key={idx} className="relative pl-8">
                          <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
                          <h4 className="font-bold text-sm">{step.step}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {step.resources.map((res, rIdx) => (
                              <span key={rIdx} className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground">
                                {res}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Quiz Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Self-Reflection Quiz</CardTitle>
                    <CardDescription>Test your knowledge for the next level.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      {result.quiz_questions.map((q, idx) => (
                        <AccordionItem key={idx} value={`item-${idx}`}>
                          <AccordionTrigger className="text-left">{q.question}</AccordionTrigger>
                          <AccordionContent className="space-y-4">
                            <div className="grid grid-cols-1 gap-2">
                              {q.options.map((opt, oIdx) => (
                                <div key={oIdx} className="p-3 border rounded-md text-sm hover:bg-muted cursor-pointer">
                                  {opt}
                                </div>
                              ))}
                            </div>
                            <div className="p-4 bg-muted/50 rounded-md text-sm">
                              <p className="font-bold text-green-600 mb-1">Correct Answer: {q.correct_answer}</p>
                              <p className="text-muted-foreground">{q.explanation}</p>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>

                {/* Chat with Career Coach */}
                <Card className="border-primary/20 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="h-5 w-5 text-primary" /> Chat with AI Career Coach
                    </CardTitle>
                    <CardDescription>
                      Ask follow-up questions about your career path, skills, or interview tips.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px] pr-4 mb-4 rounded-md border p-4 bg-muted/30">
                      {chatHistory.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                          <Bot className="h-12 w-12 mb-2" />
                          <p>Ask me anything about your career!</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {chatHistory.map((msg, idx) => (
                            <div
                              key={idx}
                              className={`flex gap-3 ${
                                msg.role === 'user' ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              {msg.role === 'model' && (
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                  <Bot className="h-5 w-5 text-primary" />
                                </div>
                              )}
                              <div
                                className={`rounded-lg p-3 max-w-[80%] text-sm ${
                                  msg.role === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-card border shadow-sm'
                                }`}
                              >
                                {msg.content}
                              </div>
                              {msg.role === 'user' && (
                                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                                  <User className="h-5 w-5 text-primary-foreground" />
                                </div>
                              )}
                            </div>
                          ))}
                          {isChatLoading && (
                            <div className="flex gap-3 justify-start">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Bot className="h-5 w-5 text-primary" />
                              </div>
                              <div className="bg-card border shadow-sm rounded-lg p-3">
                                <Loader className="h-4 w-4 animate-spin text-muted-foreground" />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </ScrollArea>
                    
                    <form onSubmit={handleChatSubmit} className="flex gap-2">
                      <Input 
                        value={chatInput} 
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type your question here..."
                        disabled={isChatLoading}
                        className="flex-1"
                      />
                      <Button type="submit" disabled={isChatLoading || !chatInput.trim()}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </form>
                  </CardContent>
                </Card>

              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-xl text-muted-foreground bg-muted/10">
                <Target className="h-16 w-16 mb-4 opacity-20" />
                <h3 className="font-semibold text-xl">Plan Your Career</h3>
                <p className="text-base max-w-md mx-auto mt-2">
                  Fill out your profile on the left to generate a personalized career roadmap, skill analysis, and readiness quiz.
                </p>
              </div>
            )}
          </div>
        </div>
      </Containers>
    </div>
  );
};

export default CareerGuidancePage;
