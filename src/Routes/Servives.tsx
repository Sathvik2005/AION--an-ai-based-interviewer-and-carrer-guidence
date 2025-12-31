import Containers from "@/components/Containers";
import { Button } from "@/components/ui/button";
import { BrainCircuit, FileText, Target } from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    icon: <BrainCircuit className="w-12 h-12 text-blue-600 dark:text-blue-400" />,
    title: "AI Mock Interviews",
    desc: "Practice technical interviews with real-time feedback.",
    link: "/generate",
    color: "bg-blue-100 dark:bg-blue-900/20"
  },
  {
    icon: <FileText className="w-12 h-12 text-purple-600 dark:text-purple-400" />,
    title: "Resume Analysis",
    desc: "Get your resume scored and improved by AI.",
    link: "/resume-analysis",
    color: "bg-purple-100 dark:bg-purple-900/20"
  },
  {
    icon: <Target className="w-12 h-12 text-green-600 dark:text-green-400" />,
    title: "Career Guidance",
    desc: "Find your path and learn what skills you need.",
    link: "/career-guidance",
    color: "bg-green-100 dark:bg-green-900/20"
  },
];

const ServicesPage = () => {
  return (
    <div className="min-h-screen bg-background py-16">
      <Containers>
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-foreground mb-4">Our Services</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Tools to help you succeed in your job search.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <div key={idx} className="bg-card p-8 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
              <div className={`w-16 h-16 rounded-lg ${service.color} flex items-center justify-center mb-6`}>
                {service.icon}
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">{service.title}</h3>
              <p className="text-muted-foreground mb-6">{service.desc}</p>
              <Link to={service.link}>
                <Button className="w-full" variant="outline">
                  Try Now
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </Containers>
    </div>
  );
};

export default ServicesPage;