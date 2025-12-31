import { Interview } from "@/types";
import { useAuth } from "@clerk/clerk-react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { TooltipButton } from "./TooltipButton";
import { Eye, Newspaper, Sparkles, Share2 } from "lucide-react";
import { toast } from "sonner";

interface InterviewPinProps {
  interview: Interview;
  // Action should not display on onMockPage
  onMockPage?: boolean;
}

export const InterviewPin = ({
  interview,
  onMockPage = false,
}: InterviewPinProps) => {
  const navigate = useNavigate();
  useAuth();

  const onShare = () => {
    const interviewUrl = `${window.location.origin}/generate/interview/${interview.id}`;
    navigator.clipboard.writeText(interviewUrl);
    toast.success("Link Copied", {
      description: "Interview link copied to clipboard. Share it with the candidate.",
    });
  };

  return (
    <Card className="p-4 rounded-md shadow-none border border-border hover:border-primary/50 cursor-pointer transition-all duration-300 space-y-4 bg-card/50 hover:bg-card">
      <CardTitle className="text-lg font-semibold tracking-tight">{interview?.position}</CardTitle>
      <CardDescription className="line-clamp-2">{interview?.description}</CardDescription>
      <div className="w-full flex items-center gap-2 flex-wrap">
        {interview.techStack.split(",").map((word, index) => (
          <Badge
            key={index}
            variant={"outline"}
            className="text-xs text-muted-foreground hover:border-primary hover:bg-primary/10 hover:text-primary"
          >
            {word}
          </Badge>
        ))}
      </div>
      <CardFooter
        className={cn(
          "w-full flex items-center p-0",
          onMockPage ? "justify-end" : "justify-between"
        )}
      >
        <p className="text-[12px] text-muted-foreground truncate whitespace-nowrap ">
          {`${new Date(interview.createdAt.toDate()).toLocaleDateString(
            "en-US",
            { dateStyle: "long" }
          )} - ${new Date(interview.createdAt.toDate()).toLocaleTimeString(
            "en-US",
            { timeStyle: "short" }
          )}`}
        </p>

        {/* Action buttons */}
        {!onMockPage && (
          <div className="flex items-center justify-center gap-1">
            <TooltipButton
              content="View"
              buttonVariant={"ghost"}
              icon={<Eye className="w-4 h-4" />}
              onClick={() => {
                navigate(`/generate/${interview.id}`, { replace: true });
              }}
              loading={false}
              buttonClassName="hover:text-sky-500"
              disabled={false}
            />
            <TooltipButton
              content={"Feedback"}
              buttonVariant={"ghost"}
              icon={<Newspaper className="w-4 h-4" />}
              onClick={() => {
                navigate(`/generate/feedback/${interview.id}`, {
                  replace: true,
                });
              }}
              loading={false}
              buttonClassName="hover:text-yellow-500"
              disabled={false}
            />

            <TooltipButton
              content="Start"
              buttonVariant={"ghost"}
              icon={<Sparkles className="w-4 h-4" />}
              onClick={() => {
                navigate(`/generate/interview/${interview.id}`, {
                  replace: true,
                });
              }}
              loading={false}
              buttonClassName="hover:text-sky-500"
              disabled={false}
            />
            
            <TooltipButton
              content="Share"
              buttonVariant={"ghost"}
              icon={<Share2 className="w-4 h-4" />}
              onClick={onShare}
              loading={false}
              buttonClassName="hover:text-green-500"
              disabled={false}
            />
          </div>
        )}
      </CardFooter>
    </Card>
  );
};
