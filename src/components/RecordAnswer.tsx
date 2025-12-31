import { interviewEngine } from "@/services/interviewEngine";
import { useAuth } from "@clerk/clerk-react";
import WebCam from "react-webcam";
import { useEffect, useState } from "react";
import useSpeechToText, { ResultType } from "react-hook-speech-to-text";
import { useParams } from "react-router-dom";
import {
  CircleStop,
  Loader,
  Mic,
  RefreshCw,
  Save,
  Sparkles,
  Video,
  VideoOff,
  WebcamIcon,
} from "lucide-react";
import { TooltipButton } from "./TooltipButton";
import { toast } from "sonner";
import { SaveModel } from "./SaveModel";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "@/config/firebase-config";

interface AIResponse {
  rating: number;
  feedback: string;
}

interface RecordAnswerProps {
  question: { question: string; answer: string };
  isWebCam: boolean;
  setIsWebCam: (value: boolean) => void;
  interviewData?: {
    position: string;
    description: string;
    experience: number;
    techStack: string;
  };
}

export const RecordAnswer = ({
  question,
  isWebCam,
  setIsWebCam,
  interviewData,
}: RecordAnswerProps) => {
  const {
    interimResult,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false,
  });

  // States to have manage the answer wrt to questions
  const [userAnswer, setUserAnswer] = useState("");
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { userId } = useAuth();
  const { interviewId } = useParams();

  // Recording the answer of the user function
  const recordUserAnswer = async () => {
    if (isRecording) {
      stopSpeechToText();
    } else {
      startSpeechToText();
    }
  };

  const handleGenerateFeedback = async () => {
      if (userAnswer?.length < 30) {
        toast.error("Error", {
          description: "Your answer should be more than 30 characters",
        });
        return;
      }

      // Ai result is used to save
      const result = await generateResult(
        question.question,
        userAnswer
      );

      // Store the results
      setAiResult(result);
  };

  // Function to generate AI result
  const generateResult = async (
    qst: string,
    userAns: string
  ): Promise<AIResponse> => {
    setIsAIGenerating(true);

    try {
      // Use the centralized Interview Engine (Module C)
      // This handles Multimodal Analysis (Text + Emotion) and Detailed Evaluation
      const result = await interviewEngine.processMultimodalResponse(
        qst,
        userAns,
        interviewData
      );

      // Map the detailed result to the simple interface expected by the UI
      // The full analysis is stored in result.full_analysis if needed later
      return {
        rating: Math.round(result.score / 10), // Convert 0-100 to 0-10
        feedback: JSON.stringify(result.full_analysis || {
          feedback: result.feedback,
          improvement_tips: result.improvement_tips
        }) 
      };
    } catch (error) {
      console.log(error);
      toast("Error", {
        description: error instanceof Error ? error.message : "An error occured while generating feedback.",
      });
      return { rating: 0, feedback: "Unable to generate feedback" };
    } finally {
      setIsAIGenerating(false);
    }
  };

  // Record New Answer function
  const recordNewAnswer = () => {
    setUserAnswer("");
    stopSpeechToText();
    startSpeechToText();
  };
  // This is used for saving the user answer into the database
  const saveUserAnswer = async () => {
    setLoading(true);
    console.log("Saving answer...", { aiResult, userAnswer, question }); // Debugging log
    // If not ai result generated then return
    if (!aiResult) {
      return;
    }

    // For current question
    const currentQuestion = question.question;
    try {
      // query the firebase to check if the user answer alreadhy exists or not
      const userAnswerQuery = query(
        collection(db, "userAnswers"),
        where("userId", "==", userId),
        where("question", "==", currentQuestion)
      );

      const querySnap = await getDocs(userAnswerQuery);
      // If the user already answer the question don't save it
      if (!querySnap.empty) {
        console.log("Query Sanp Size", querySnap.size);
        toast.info("Already Answered", {
          description: "You have already answered this question",
        });
        return;
      } else {
        // save the user answer into database

        await addDoc(collection(db, "userAnswers"), {
          mockIdRef: interviewId,
          question: question.question,
          correct_ans: question.answer,
          user_ans: userAnswer,
          feedback: aiResult.feedback,
          rating: aiResult.rating,
          userId,
          createdAt: serverTimestamp(),
          updateAt: serverTimestamp(),
        });

        toast("Saved", { description: "Your answer has been saved.. " });
      }

      // Save the AI result to the database
      setUserAnswer("");
      // Stop the speech to text
      stopSpeechToText();
    } catch (error) {
      toast("Error", {
        description: "An error occured while generating the feedback.",
      });
      console.log(error);
    } finally {
      setLoading(false);
      setOpen(!open);
    }
  };

  // For collecting the data , when we click on mic option , it need to combine all transcription
  useEffect(() => {
    const combineTranscripts = results
      .filter((result): result is ResultType => typeof result !== "string")
      .map((result) => result.transcript)
      .join(" ");

    setUserAnswer(combineTranscripts);
  }, [results]);

  return (
    <div className="w-full flex flex-col items-center gap-8 mt-4">
      {/* Save Modal */}
      <SaveModel
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={saveUserAnswer}
        loading={loading}
      />

      {/* WebCam  */}
      <div className="w-full h-[400px] md:w-96 flex flex-col items-center justify-center border p-4 bg-muted/50 rounded-md">
        {isWebCam ? (
          <WebCam
            onUserMedia={() => setIsWebCam(true)}
            onUserMediaError={() => setIsWebCam(false)}
            className="w-full h-full object-cover rounded-md"
          />
        ) : (
          <WebcamIcon className="min-w-24 min-h-24 text-muted-foreground" />
        )}
      </div>

      {/* Action button Section */}
      <div className="flex itece justify-center gap-3">
        {/* video */}
        <TooltipButton
          content={isWebCam ? "Turn Off" : "Turn On"}
          icon={
            isWebCam ? (
              <VideoOff className="min-w-5 min-h-5" />
            ) : (
              <Video className="min-w-5 min-h-5" />
            )
          }
          onClick={() => setIsWebCam(!isWebCam)}
        />

        {/* Audio Button */}
        <TooltipButton
          content={isRecording ? "Stop Recording" : "Start Recording"}
          icon={
            isRecording ? (
              <CircleStop className="min-w-5 min-h-5" />
            ) : (
              <Mic className="min-w-5 min-h-5" />
            )
          }
          onClick={recordUserAnswer}
        />

        {/* Record Again button */}
        <TooltipButton
          content="Record Again"
          icon={<RefreshCw className="min-w-5 min-h-5" />}
          onClick={recordNewAnswer}
        />

        {/* Generate Feedback Button */}
        <TooltipButton
          content="Generate Feedback"
          icon={
            isAIGenerating ? (
              <Loader className="min-w-5 min-h-5 animate-spin" />
            ) : (
              <Sparkles className="min-w-5 min-h-5" />
            )
          }
          onClick={handleGenerateFeedback}
          disabled={userAnswer.length < 30 || isRecording || isAIGenerating}
        />

        {/* Save Button Answer */}
        <TooltipButton
          content="Save Result"
          icon={<Save className="min-w-5 min-h-5" />}
          onClick={() => setOpen(!open)}
          disabled={!aiResult}
        />
      </div>

      {/* Answer record section */}
      <div className="w-full mt-4 p-4 border rounded-md bg-muted/50">
        <h2 className="text-lg font-semibold">Your Answer:</h2>

        <p className="text-sm mt-2 text-muted-foreground whitespace-normal">
          {userAnswer || "Start recording to see your answer here"}
        </p>

        {interimResult && (
          <p className="test-sm text-muted-foreground mt-2">
            <strong>Current Speech:</strong>
            {interimResult}
          </p>
        )}
      </div>
    </div>
  );
};
