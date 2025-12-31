import { db } from "@/config/firebase-config";
import { Interview } from "@/types";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoaderPage from "./Loaderpage";
import { CustomBreadCrum } from "@/components/CustomBreadCrum";
import { Button } from "@/components/ui/button";
import { Lightbulb, Sparkles, WebcamIcon, Camera, CameraOff, Share2 } from "lucide-react";
import { InterviewPin } from "@/components/InterviewPin";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import WebCam from "react-webcam";
import Containers from "@/components/Containers";
import { toast } from "sonner";

export const MockLoadPage = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isWebCamEnabled, setIsWebCamEnabled] = useState(false);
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

  const onShare = () => {
    const interviewUrl = `${window.location.origin}/generate/interview/${interviewId}`;
    navigator.clipboard.writeText(interviewUrl);
    toast.success("Link Copied", {
      description: "Interview link copied to clipboard. Share it with the candidate.",
    });
  };

  if (isLoading) {
    return <LoaderPage className="w-full h-[70vh]" />;
  }

  if (!interviewId || !interview) {
    navigate("/generate", { replace: true });
    return null;
  }

  return (
    <Containers className="py-10">
      <div className="flex flex-col gap-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <CustomBreadCrum
            breadCrumbPage={interview.position}
            breadCrumbItems={[{ label: "Mock Interviews", link: "/generate" }]}
          />
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button variant="outline" size="lg" onClick={onShare} className="flex-1 md:flex-none">
              <Share2 className="mr-2 w-4 h-4" /> Share
            </Button>
            <Link to={`/generate/interview/${interviewId}/start`} className="flex-1 md:flex-none">
              <Button size="lg" className="w-full shadow-md hover:shadow-lg transition-all">
                Start Simulation <Sparkles className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Details & Instructions */}
          <div className="space-y-6">
            <InterviewPin interview={interview} onMockPage />

            <Alert className="bg-primary/5 border-primary/20 p-6">
              <div className="flex gap-4">
                <div className="p-2 bg-primary/10 rounded-full h-fit">
                  <Lightbulb className="h-6 w-6 text-primary" />
                </div>
                <div className="space-y-2">
                  <AlertTitle className="text-lg font-semibold text-primary">System Check & Instructions</AlertTitle>
                  <AlertDescription className="text-muted-foreground leading-relaxed">
                    <ul className="list-disc list-inside space-y-1 ml-1">
                      <li>Enable your webcam and microphone for the full experience.</li>
                      <li>The session consists of 5 AI-generated questions.</li>
                      <li>Speak clearly and take your time to answer.</li>
                      <li>You will receive a detailed performance report at the end.</li>
                    </ul>
                    <div className="mt-4 pt-4 border-t border-primary/10 text-xs font-medium text-primary/80">
                      Privacy Note: Your video is processed locally and never recorded.
                    </div>
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          </div>

          {/* Right Column: Webcam Preview */}
          <div className="flex flex-col gap-4">
            <div className="w-full aspect-video bg-muted rounded-xl border-2 border-dashed border-border overflow-hidden relative flex items-center justify-center shadow-inner">
              {isWebCamEnabled ? (
                <WebCam
                  onUserMedia={() => setIsWebCamEnabled(true)}
                  onUserMediaError={() => setIsWebCamEnabled(false)}
                  className="w-full h-full object-cover"
                  mirrored={true}
                />
              ) : (
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                  <div className="p-6 bg-background rounded-full shadow-sm">
                    <WebcamIcon className="w-12 h-12 opacity-50" />
                  </div>
                  <p>Camera is disabled</p>
                </div>
              )}
            </div>
            
            <Button 
              variant={isWebCamEnabled ? "destructive" : "secondary"}
              className="w-full py-6 text-base"
              onClick={() => setIsWebCamEnabled(!isWebCamEnabled)}
            >
              {isWebCamEnabled ? (
                <>
                  <CameraOff className="mr-2 w-5 h-5" /> Disable Camera
                </>
              ) : (
                <>
                  <Camera className="mr-2 w-5 h-5" /> Enable Camera
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </Containers>
  );
};
