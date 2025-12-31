import { Interview } from "@/types";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LoaderPage from "./Loaderpage";
import { CustomBreadCrum } from "@/components/CustomBreadCrum";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/config/firebase-config";
import { Lightbulb } from "lucide-react";
import { QuestionSection } from "@/components/QuestionSection";

export const MockInterviewPage = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsLoading(true);
    const fetchInterview = async () => {
      if (interviewId) {
        try {
          const interviewDoc = await getDoc(doc(db, "interviews", interviewId));
          if (interviewDoc.exists()) {
            setInterview({
              id: interviewDoc.id,
              ...interviewDoc.data(),
            } as Interview);
          }
        } catch (error) {
          console.log(error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchInterview();
  }, [interviewId, navigate]);

  if (isLoading) {
    return <LoaderPage className="w-full h-[70vh]" />;
  }

  if (!interviewId) {
    navigate("/generate", { replace: true });
  }

  if (!interview) {
    navigate("/generate", { replace: true });
  }

  return (
    <div className="flex flex-col w-full gap-8 py-5">
      <CustomBreadCrum
        breadCrumbPage="Start"
        breadCrumbItems={[
          { label: "Mock Interviews", link: "/generate" },
          {
            label: interview?.position || "",
            link: `/generate/interview/${interview?.id}`,
          }
        ]}
      />


      {/* Alert component for shadcn */}
      <div className="w-full">
      <Alert className="bg-muted/50 border border-border p-4 rounded-md flex items-start gap-3 -mt-3">
        <Lightbulb className="h-5 w-5 text-primary" />
        <div>
          <AlertTitle className="text-foreground font-semibold tracking-tight">System Briefing</AlertTitle>
          <AlertDescription className="text-sm text-muted-foreground mt-1 leading-relaxed">
            Enable your webcam and microphone to initiate the simulation. 
            The session consists of five technical and behavioral challenges. 
            You will receive a performance audit upon completion.{" "}
            <br />
            <br />
            <span className="font-medium text-foreground">Privacy Protocol:</span> Video feed is processed locally and{" "}
            <strong>never recorded</strong>. You may disable sensors at any time.
          </AlertDescription>
        </div>
      </Alert>
      </div>

        {/* Mock interview question section  */}
        {interview?.questions && interview?.questions.length > 0 ? (
            <div className="mt-4 w-full flex flex-col items-start gap-4">
                <QuestionSection 
                  questions={interview?.questions}
                  interviewData={{
                    position: interview.position,
                    description: interview.description,
                    experience: interview.experience,
                    techStack: interview.techStack
                  }}
                />
            </div>
        ) : (
          <div className="w-full p-8 text-center border rounded-lg bg-muted/20">
            <p className="text-muted-foreground">No questions generated for this interview. Please try creating a new one.</p>
          </div>
        )}

    </div>
  );
};
