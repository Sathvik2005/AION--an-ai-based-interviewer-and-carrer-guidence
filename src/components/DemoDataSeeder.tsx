import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/config/firebase-config";
import { useAuth } from "@clerk/clerk-react";
import { doc, setDoc } from "firebase/firestore";
import { Loader, Wand2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const demoProfiles = {
  "fullstack": {
    bio: "Passionate Full Stack Developer with 3 years of experience building scalable web applications using React, Node.js, and Cloud technologies.",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    linkedin: "https://linkedin.com/in/demo-fullstack",
    github: "https://github.com/demo-fullstack",
    portfolio: "https://demo-fullstack.dev",
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "AWS", "Tailwind CSS", "Docker"],
    experience: [
      {
        id: "1",
        role: "Senior Full Stack Developer",
        company: "TechCorp Inc.",
        duration: "2023 - Present",
        description: "Leading a team of 5 developers. Architected the new microservices backend using Node.js and Kubernetes."
      },
      {
        id: "2",
        role: "Frontend Developer",
        company: "WebSolutions LLC",
        duration: "2021 - 2023",
        description: "Developed responsive UI components using React and Redux. Improved site performance by 40%."
      }
    ],
    education: [
      {
        id: "1",
        degree: "B.S. Computer Science",
        school: "University of Tech",
        year: "2021"
      }
    ]
  },
  "ml": {
    bio: "Machine Learning Engineer focused on building predictive models and deploying them to production. Experienced with PyTorch and MLOps.",
    phone: "+1 (555) 987-6543",
    location: "New York, NY",
    linkedin: "https://linkedin.com/in/demo-ml",
    github: "https://github.com/demo-ml",
    portfolio: "https://demo-ml.ai",
    skills: ["Python", "PyTorch", "TensorFlow", "Scikit-learn", "MLOps", "AWS SageMaker", "SQL"],
    experience: [
      {
        id: "1",
        role: "Machine Learning Engineer",
        company: "DataDriven AI",
        duration: "2022 - Present",
        description: "Developed and deployed recommendation systems serving 1M+ users. Optimized model inference time by 50%."
      }
    ],
    education: [
      {
        id: "1",
        degree: "M.S. Artificial Intelligence",
        school: "Tech Institute",
        year: "2022"
      }
    ]
  },
  "ai": {
    bio: "AI Engineer specializing in Large Language Models and Generative AI. Building the next generation of intelligent agents.",
    phone: "+1 (555) 456-7890",
    location: "Remote",
    linkedin: "https://linkedin.com/in/demo-ai",
    github: "https://github.com/demo-ai",
    portfolio: "https://demo-ai.io",
    skills: ["LLMs", "LangChain", "OpenAI API", "Python", "Vector Databases", "RAG", "Prompt Engineering"],
    experience: [
      {
        id: "1",
        role: "AI Research Engineer",
        company: "FutureMind Labs",
        duration: "2023 - Present",
        description: "Fine-tuning LLMs for specific domain tasks. Implementing RAG pipelines for enterprise knowledge bases."
      },
      {
        id: "2",
        role: "Software Engineer",
        company: "InnovateSoft",
        duration: "2021 - 2023",
        description: "Backend development with a focus on integrating AI services."
      }
    ],
    education: [
      {
        id: "1",
        degree: "B.S. Computer Science",
        school: "State University",
        year: "2021"
      }
    ]
  },
  "data": {
    bio: "Data Analyst with a knack for storytelling through data. Expert in SQL, Tableau, and Python for data visualization.",
    phone: "+1 (555) 789-0123",
    location: "Chicago, IL",
    linkedin: "https://linkedin.com/in/demo-data",
    github: "https://github.com/demo-data",
    portfolio: "https://demo-data.viz",
    skills: ["SQL", "Tableau", "Power BI", "Python", "Pandas", "Excel", "Statistics"],
    experience: [
      {
        id: "1",
        role: "Senior Data Analyst",
        company: "FinTech Global",
        duration: "2022 - Present",
        description: "Creating executive dashboards to track KPIs. Analyzing customer churn patterns to improve retention."
      }
    ],
    education: [
      {
        id: "1",
        degree: "B.S. Statistics",
        school: "City College",
        year: "2022"
      }
    ]
  }
};

export const DemoDataSeeder = () => {
  const { userId } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const seedProfile = async (role: keyof typeof demoProfiles) => {
    if (!userId) return;
    setLoading(role);
    try {
      const profileData = demoProfiles[role];
      await setDoc(doc(db, "users", userId), profileData, { merge: true });
      toast.success(`Profile updated to ${role.toUpperCase()} Demo!`);
      // Force reload to reflect changes if necessary, or rely on real-time listeners if implemented
      window.location.reload(); 
    } catch (error) {
      console.error("Error seeding profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card className="mt-8 border-dashed border-2 bg-muted/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-primary" />
          Demo Profile Seeder
        </CardTitle>
        <CardDescription>
          Quickly populate your profile with mock data for testing purposes.
          <br />
          <span className="text-xs text-red-500 font-medium">Warning: This will overwrite your current profile data.</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Button 
          variant="outline" 
          onClick={() => seedProfile("fullstack")}
          disabled={!!loading}
          className="w-full"
        >
          {loading === "fullstack" && <Loader className="w-4 h-4 mr-2 animate-spin" />}
          Full Stack Dev
        </Button>
        <Button 
          variant="outline" 
          onClick={() => seedProfile("ml")}
          disabled={!!loading}
          className="w-full"
        >
          {loading === "ml" && <Loader className="w-4 h-4 mr-2 animate-spin" />}
          ML Engineer
        </Button>
        <Button 
          variant="outline" 
          onClick={() => seedProfile("ai")}
          disabled={!!loading}
          className="w-full"
        >
          {loading === "ai" && <Loader className="w-4 h-4 mr-2 animate-spin" />}
          AI Engineer
        </Button>
        <Button 
          variant="outline" 
          onClick={() => seedProfile("data")}
          disabled={!!loading}
          className="w-full"
        >
          {loading === "data" && <Loader className="w-4 h-4 mr-2 animate-spin" />}
          Data Analyst
        </Button>
      </CardContent>
    </Card>
  );
};
