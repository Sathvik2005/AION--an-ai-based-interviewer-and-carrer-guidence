import { db } from "@/config/firebase-config";
import { Interview, UserAnswer } from "@/types";
import { useAuth } from "@clerk/clerk-react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import LoaderPage from "./Loaderpage";
import { CustomBreadCrum } from "@/components/CustomBreadCrum";
import { Headings } from "@/components/Headings";
import { InterviewPin } from "@/components/InterviewPin";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { CircleCheck, Star } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import Containers from "@/components/Containers";

export const FeedBack = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedbacks, setFeedbacks] = useState<UserAnswer[]>([]);
  const [activeFeed, setActiveFeed] = useState("");
  const { userId } = useAuth();
  const navigate = useNavigate();

  if (!interviewId) {
    navigate("/generate", { replace: true });
  }

  useEffect(() => {
    const fetchData = async () => {
      if (!interviewId) return;
      setIsLoading(true);

      try {
        // 1. Fetch Interview Details
        const interviewDoc = await getDoc(doc(db, "interviews", interviewId));
        
        if (!interviewDoc.exists()) {
          toast.error("Interview not found");
          navigate("/generate");
          return;
        }

        const interviewData = {
          id: interviewDoc.id,
          ...interviewDoc.data(),
        } as Interview;

        setInterview(interviewData);

        // 2. Fetch Feedbacks based on role
        // If current user is the creator, show ALL answers (Interviewer Mode)
        // If current user is a candidate, show only THEIR answers (Candidate Mode)
        let feedbackQuery;
        
        if (interviewData.userId === userId) {
          feedbackQuery = query(
            collection(db, "userAnswers"),
            where("mockIdRef", "==", interviewId),
            // Order by createdAt desc if possible, but requires index. 
            // For now, we'll sort in memory if needed.
          );
        } else {
          feedbackQuery = query(
            collection(db, "userAnswers"),
            where("mockIdRef", "==", interviewId),
            where("userId", "==", userId)
          );
        }

        const querySnap = await getDocs(feedbackQuery);
        const feedbackData: UserAnswer[] = querySnap.docs.map((doc) => {
          return { id: doc.id, ...doc.data() } as UserAnswer;
        });

        setFeedbacks(feedbackData);

      } catch (error) {
        console.log(error);
        toast.error("Error fetching data", {
          description: "Something went wrong. Please try again later.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [interviewId, navigate, userId]);

  const overAllRating = useMemo(() => {
    if (feedbacks.length === 0) return "0.0";

    const totalRatings = feedbacks.reduce(
      (acc, feedback) => acc + feedback.rating,
      0
    );

    return (totalRatings / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  if (isLoading) {
    return <LoaderPage className="w-full h-[70vh]" />;
  }

  return (
    <Containers className="py-8">
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between w-full gap-2">
          <CustomBreadCrum
            breadCrumbPage={"Feedback"}
            breadCrumbItems={[
              { label: "Mock Interviews", link: "/generate" },
              {
                label: `${interview?.position}`,
                link: `/generate/interview/${interview?.id}`,
              },
            ]}
          />
        </div>

        <div className="space-y-2">
          <Headings
            title="Performance Analysis"
            description="Detailed breakdown of your interview session with AI-generated insights."
          />
          
          <div className="flex items-center gap-2 mt-4">
            <p className="text-muted-foreground">Overall Score:</p>
            <span className="text-primary font-bold text-2xl">
              {overAllRating} <span className="text-sm font-normal text-muted-foreground">/ 10</span>
            </span>
          </div>
        </div>

        {interview && <InterviewPin interview={interview} onMockPage />}

        <div className="space-y-4">
          <Headings title="Question Breakdown" isSubHeading />

          {feedbacks && feedbacks.length > 0 ? (
            <Accordion type="single" collapsible className="space-y-4">
              {feedbacks.map((feed) => (
                <AccordionItem
                  key={feed.id}
                  value={feed.id}
                  className="border rounded-lg shadow-sm bg-card overflow-hidden"
                >
                  <AccordionTrigger
                    onClick={() => setActiveFeed(feed.id)}
                    className={cn(
                      "px-6 py-4 hover:no-underline hover:bg-muted/50 transition-colors",
                      activeFeed === feed.id && "bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <span className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                        feed.rating >= 7 ? "border-green-500 text-green-600 bg-green-50" :
                        feed.rating >= 4 ? "border-yellow-500 text-yellow-600 bg-yellow-50" :
                        "border-red-500 text-red-600 bg-red-50"
                      )}>
                        {feed.rating}
                      </span>
                      <span className="font-medium text-foreground">{feed.question}</span>
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="px-6 py-6 space-y-6 border-t border-border bg-card/50">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="border-none shadow-none bg-green-500/5 ring-1 ring-green-500/20">
                        <div className="p-4 space-y-2">
                          <CardTitle className="flex items-center text-base text-green-700 dark:text-green-400">
                            <CircleCheck className="mr-2 w-4 h-4" />
                            Expected Answer
                          </CardTitle>
                          <CardDescription className="text-foreground/90 leading-relaxed">
                            {feed.correct_ans}
                          </CardDescription>
                        </div>
                      </Card>

                      <Card className="border-none shadow-none bg-blue-500/5 ring-1 ring-blue-500/20">
                        <div className="p-4 space-y-2">
                          <CardTitle className="flex items-center text-base text-blue-700 dark:text-blue-400">
                            <div className="mr-2 h-4 w-4 rounded-full border-2 border-current" />
                            Your Answer
                          </CardTitle>
                          <CardDescription className="text-foreground/90 leading-relaxed">
                            {feed.user_ans}
                          </CardDescription>
                        </div>
                      </Card>
                    </div>

                    <Card className="border-none shadow-none bg-muted/50 ring-1 ring-border">
                      <div className="p-4 space-y-4">
                        <CardTitle className="flex items-center text-base">
                          <Star className="mr-2 w-4 h-4 text-primary" />
                          AI Analysis & Feedback
                        </CardTitle>

                        <div className="text-sm text-muted-foreground">
                          {(() => {
                            try {
                              const feedback = JSON.parse(feed.feedback);
                              if (!feedback.career_reasoning) return feed.feedback;
                              
                              return (
                                <div className="space-y-6">
                                  <div className="p-4 rounded-md bg-background border border-border">
                                    <p className="leading-relaxed">{feedback.career_reasoning}</p>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                      <h5 className="font-semibold text-xs text-green-600 uppercase tracking-wider">Strengths</h5>
                                      <ul className="list-disc list-inside space-y-1">
                                        {feedback.skill_gap_analysis?.strengths?.map((s: string, i: number) => (
                                          <li key={i} className="text-foreground/80">{s}</li>
                                        ))}
                                      </ul>
                                    </div>
                                    <div className="space-y-2">
                                      <h5 className="font-semibold text-xs text-red-600 uppercase tracking-wider">Missing Skills</h5>
                                      <ul className="list-disc list-inside space-y-1">
                                        {feedback.skill_gap_analysis?.missing_skills?.map((s: string, i: number) => (
                                          <li key={i} className="text-foreground/80">{s}</li>
                                        ))}
                                      </ul>
                                    </div>
                                     <div className="space-y-2">
                                      <h5 className="font-semibold text-xs text-yellow-600 uppercase tracking-wider">Areas to Improve</h5>
                                      <ul className="list-disc list-inside space-y-1">
                                        {feedback.skill_gap_analysis?.weak_skills?.map((s: string, i: number) => (
                                          <li key={i} className="text-foreground/80">{s}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              );
                            } catch (e) {
                              return feed.feedback;
                            }
                          })()}
                        </div>
                      </div>
                    </Card>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-xl bg-muted/10">
              <div className="p-4 rounded-full bg-muted mb-4">
                <Star className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No Feedback Available</h3>
              <p className="text-muted-foreground max-w-sm mt-2">
                Complete the interview questions to generate your personalized performance report.
              </p>
            </div>
          )}
        </div>
      </div>
    </Containers>
  );
};
