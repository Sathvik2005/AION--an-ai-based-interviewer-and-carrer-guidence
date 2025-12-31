import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, TrendingUp, Code, Briefcase, PenTool, LineChart, Globe, Star, ChevronRight, ShieldCheck, Zap, BrainCircuit, Loader } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Containers from "@/components/Containers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@clerk/clerk-react";
import { toast } from "sonner";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/config/firebase-config";
import { popularQuizzes } from "@/data/popularQuizzes";

const categories = [
  { id: "all", label: "All", icon: Globe },
  { id: "tech", label: "Technology", icon: Code },
  { id: "business", label: "Business", icon: Briefcase },
  { id: "design", label: "Design", icon: PenTool },
  { id: "data", label: "Data Science", icon: LineChart },
  { id: "marketing", label: "Marketing", icon: TrendingUp },
];

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Analysis",
    description: "Get instant, brutal feedback on your resume and interview answers from our advanced AI models."
  },
  {
    icon: ShieldCheck,
    title: "Reality Check",
    description: "We don't sugarcoat. Find out exactly where you stand against industry standards before you apply."
  },
  {
    icon: Zap,
    title: "Real-time Simulation",
    description: "Experience the pressure of a real interview with adaptive questions that get harder as you go."
  }
];

const popularInterviews = [
  {
    id: 1,
    title: "Frontend Developer",
    role: "Software Engineering",
    difficulty: "Intermediate",
    questions: 15,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&q=80",
  },
  {
    id: 2,
    title: "Product Manager",
    role: "Product Management",
    difficulty: "Advanced",
    questions: 12,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
  },
  {
    id: 3,
    title: "Data Scientist",
    role: "Data Science",
    difficulty: "Hard",
    questions: 20,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
  },
  {
    id: 4,
    title: "UX Designer",
    role: "Design",
    difficulty: "Intermediate",
    questions: 10,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
  },
];

const HomePage = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState<number | null>(null);
  const { userId, isSignedIn } = useAuth();
  const navigate = useNavigate();

  const handleStartQuiz = async (interview: typeof popularInterviews[0]) => {
    if (!isSignedIn) {
      toast.info("Please sign in to start the quiz");
      navigate("/sign-in");
      return;
    }

    setLoading(interview.id);

    try {
      const questions = popularQuizzes[interview.title as keyof typeof popularQuizzes];
      
      if (!questions) {
        toast.error("Quiz content not found");
        return;
      }

      const resp = await addDoc(collection(db, "interviews"), {
        mockIdRef: Math.random().toString(36).substring(7), // Generate a random ID
        questions: questions,
        position: interview.title,
        description: `Popular ${interview.difficulty} level quiz for ${interview.title}`,
        experience: interview.difficulty === "Intermediate" ? 3 : interview.difficulty === "Advanced" ? 5 : 2,
        techStack: interview.role,
        userId: userId,
        createdAt: serverTimestamp(),
      });

      if (resp.id) {
        navigate(`/generate/interview/${resp.id}`);
      }
    } catch (error) {
      console.error("Error creating quiz:", error);
      toast.error("Failed to start quiz");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Hero Section */}
      <div className="relative bg-background pt-32 pb-24 border-b border-border/40 overflow-hidden">
        {/* Background Gradient Blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/10 rounded-full blur-3xl -z-10 opacity-50" />
        
        <Containers>
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="outline" className="px-4 py-1.5 text-sm border-primary/20 text-primary bg-primary/5 rounded-full">
              <Sparkles className="w-4 h-4 mr-2 inline-block" />
              AION: The AI Intelligence Suite
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold text-foreground tracking-tight leading-tight">
              From College to <span className="text-primary relative">
                Industry
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-primary/20" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>.
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Bridge the gap with AION. Master your technical skills, perfect your resume, and ace your interviews with our comprehensive AI intelligence suite.
            </p>
            
            {/* Simple Search Bar */}
            <div className="mt-10 flex flex-col sm:flex-row gap-4 max-w-xl mx-auto relative z-10">
              <Input 
                type="text" 
                placeholder="Target Role (e.g. Backend Engineer)" 
                className="h-14 text-lg border-border bg-background shadow-sm focus:ring-2 focus:ring-primary/20 rounded-lg"
              />
              <Button size="lg" className="h-14 px-8 text-lg font-semibold tracking-wide rounded-lg shadow-lg shadow-primary/20 transition-all hover:scale-105">
                TEST READINESS
              </Button>
            </div>

            <div className="pt-8 flex items-center justify-center gap-8 text-muted-foreground text-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Data Private & Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span>Instant Feedback</span>
              </div>
            </div>
          </div>
        </Containers>
      </div>

      {/* Features Grid */}
      <div className="py-24 bg-muted/30">
        <Containers>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="bg-background border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-md">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary">
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Containers>
      </div>

      {/* Categories Bar */}
      <div className="border-y border-border/40 bg-background/95 backdrop-blur-md sticky top-16 z-20">
        <Containers>
          <div className="flex items-center justify-center gap-4 md:gap-12 overflow-x-auto py-6 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex flex-col items-center gap-3 min-w-[80px] transition-all duration-300 group p-2 rounded-lg hover:bg-muted ${
                  activeCategory === cat.id 
                    ? "text-primary" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className={`p-3 rounded-full transition-all ${
                  activeCategory === cat.id ? "bg-primary/10" : "bg-muted group-hover:bg-background border border-border"
                }`}>
                  <cat.icon className="w-6 h-6" />
                </div>
                <span className={`text-sm font-medium ${activeCategory === cat.id ? "font-bold" : ""}`}>
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </Containers>
      </div>

      {/* Popular Interviews */}
      <div className="py-24">
        <Containers>
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Popular Simulations</h2>
              <p className="text-muted-foreground mt-2">Most taken assessments by candidates this week.</p>
            </div>
            <Link to="/generate" className="text-primary font-medium hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularInterviews.map((interview) => (
              <Card key={interview.id} className="group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden">
                <div className="h-40 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <img 
                    src={interview.image} 
                    alt={interview.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <Badge className="absolute top-3 right-3 z-20 bg-background/80 backdrop-blur-sm text-foreground hover:bg-background">
                    {interview.difficulty}
                  </Badge>
                  <div className="absolute bottom-3 left-3 z-20 text-white">
                    <p className="text-xs font-medium opacity-90">{interview.role}</p>
                  </div>
                </div>
                
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{interview.title}</CardTitle>
                </CardHeader>
                
                <CardContent className="pb-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BrainCircuit className="w-4 h-4" />
                      <span>{interview.questions} Questions</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span>{interview.rating}</span>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter>
                  <Button 
                    onClick={() => handleStartQuiz(interview)}
                    disabled={loading === interview.id}
                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  >
                    {loading === interview.id ? (
                      <>
                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                        Starting...
                      </>
                    ) : (
                      "Start Quiz"
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </Containers>
      </div>
    </div>
  );
};

export default HomePage;
