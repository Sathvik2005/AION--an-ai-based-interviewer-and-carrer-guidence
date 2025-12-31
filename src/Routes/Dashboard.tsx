import { Headings } from "@/components/Headings";
import { InterviewPin } from "@/components/InterviewPin";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/config/firebase-config";
import { Interview } from "@/types";
import { useAuth } from "@clerk/clerk-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { Plus, Ghost } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Containers from "@/components/Containers";
import { DashboardIntro } from "@/components/DashboardIntro";

export const Dashboard = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setloading] = useState(true);
  const { userId } = useAuth();

  useEffect(() => {
    if (!userId) return;

    const interviewQuery = query(
      collection(db, "interviews"),
      where("userId", "==", userId)
    );

    const unSubscribe = onSnapshot(
      interviewQuery,
      (snapshot) => {
        const interviewList: Interview[] = snapshot.docs.map((doc) => {
          const id = doc.id;
          return {
            id,
            ...doc.data(),
          };
        }) as Interview[];
        setInterviews(interviewList);
        setloading(false);
      },
      (error) => {
        console.log(error, "Error fetching interviews data");
        toast.error("Error", {
          description: "Something went wrong. Please try again later.",
        });
        setloading(false);
      }
    );

    return () => unSubscribe();
  }, [userId]);

  return (
    <Containers className="py-8">
      <div className="flex w-full items-center justify-between">
        <div className="space-y-1">
          <Headings
            title="Dashboard"
            description="Manage your mock interviews and track your progress."
          />
        </div>
        <div className="flex items-center gap-2">
          <DashboardIntro />
          <Link to={"/generate/create"}>
            <Button size={"default"} className="shadow-sm">
              <Plus className="w-4 h-4 mr-2" /> Add New
            </Button>
          </Link>
        </div>
      </div>
      
      <Separator className="my-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[180px] rounded-xl bg-muted/50" />
          ))
        ) : interviews.length > 0 ? (
          interviews.map((interview) => (
            <InterviewPin key={interview.id} interview={interview} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4 bg-muted/10 rounded-xl border border-dashed border-border">
            <div className="p-4 bg-muted rounded-full">
              <Ghost className="w-10 h-10 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">No Interviews Yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                You haven't created any mock interviews. Start by creating a new one to test your skills.
              </p>
            </div>
            <Link to={"/generate/create"}>
              <Button variant="outline" className="mt-4">
                <Plus className="w-4 h-4 mr-2" /> Create Interview
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Containers>
  );
};
