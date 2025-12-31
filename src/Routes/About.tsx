import { Headings } from "@/components/Headings";
import Containers from "@/components/Containers";

const AboutPage = () => {
  return (
    <div className="w-full py-12 bg-background">
      <Containers>
        <div className="flex flex-col gap-8">
          <Headings
            title="About Us"
            description="Learn more about our mission to revolutionize career preparation."
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-primary">Our Mission</h3>
              <p className="text-muted-foreground leading-relaxed">
                We are dedicated to bridging the gap between academic learning and industry expectations. 
                Our platform leverages advanced AI to provide students and job seekers with brutal, honest, 
                and constructive feedback that actually helps them grow.
              </p>
              
              <h3 className="text-2xl font-bold text-primary">Why "Reality Check"?</h3>
              <p className="text-muted-foreground leading-relaxed">
                Most mock interview platforms give generic, overly positive feedback. We believe that 
                growth comes from understanding your true gaps. Our AI is designed to be a strict mentor, 
                identifying weaknesses in your resume, technical skills, and behavioral responses so you 
                can fix them before the real interview.
              </p>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-primary">What We Offer</h3>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>AI-Powered Resume Analysis with ATS Scoring</li>
                <li>Realistic Mock Interviews with Adaptive Questioning</li>
                <li>Psychological Profiling & Intern Intelligence</li>
                <li>Personalized Career Roadmaps & Gap Analysis</li>
                <li>Resource Recommendations based on Weaknesses</li>
              </ul>
            </div>
          </div>
        </div>
      </Containers>
    </div>
  );
};

export default AboutPage;
