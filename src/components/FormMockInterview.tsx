import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { Interview } from "@/types";
import { CustomBreadCrum } from "./CustomBreadCrum";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Headings } from "./Headings";
import { Button } from "./ui/button";
import { Loader, Trash2 } from "lucide-react";
import { Separator } from "./ui/separator";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { generateAIResponse, cleanJSON } from "@/scripts";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase-config";

interface FormMockInterviewProps {
  initialData: Interview | null;
}

// This is the schema for the form validsation
const formSchema = z.object({
  position: z
    .string()
    .min(1, "Position is required")
    .max(100, "Position must be 100 characters or less"),
  description: z.string().min(10, "Description is required"),
  experience: z.coerce
    .number()
    .min(0, "Experience cannot be empty or negative"),
  techStack: z.string().min(1, "Tech stack must be at least a character"),
});

type FormData = z.infer<typeof formSchema>;

export const FormMockInterview = ({ initialData }: FormMockInterviewProps) => {
  // This is the schema for the form validsation
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
      description: initialData.description || "",
      position: initialData.position || "",
      experience: typeof initialData.experience === 'string' 
        ? parseInt(initialData.experience, 10) || 0 
        : initialData.experience || 0,
      techStack: initialData.techStack || "",
    } : {
      description: "",
      position: "",
      experience: 0,
      techStack: "",
    },
  });

  // necessary states
  const { isValid, isSubmitting } = form.formState;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { userId } = useAuth();

  // title passing
  const title = initialData?.position
    ? initialData?.position
    : "Create a new Mock Interview";

  // for breadcrum
  const breadCrumbPage = initialData?.position ? "Edit" : "Create";
  // For the actions and toastmessage
  const actions = initialData ? "Save Changes" : "Create";
  const toastMessage = initialData
    ? { title: "Updated..!", description: "Changes saved successfully..." }
    : { title: "Created..!", description: "New Mock Interview created..." };
  // const cleanAiResponse function
  const cleanAiResponse = (responseText: string) => {
    // Step 1: Extract a JSON array by capturing text between square brackets
    // using [\s\S] to match newlines as well
    const jsonArraymatch = responseText.match(/\[[\s\S]*\]/);
    
    if (!jsonArraymatch) {
      throw new Error("No JSON array found in response");
    }

    const cleanText = jsonArraymatch[0];

    // Step 2: Parse the clean JSON text into an array of objects
    try {
      return JSON.parse(cleanText);
    } catch (error) {
      throw new Error("Invalid JSON format: " + (error as Error)?.message);
    }
  };

  // Generate AI response function
  const generateAiResponse = async (data: FormData) => {
    const prompt = `
      ACT AS: Senior Technical Interviewer.
      TASK: Generate 5 technical interview questions and ideal answers.
      
      JOB CONTEXT:
      - Role: ${data?.position}
      - Description: ${data?.description}
      - Experience Level: ${data?.experience} years
      - Tech Stack: ${data?.techStack}

      REQUIREMENTS:
      1. Questions must be challenging and relevant to the experience level.
      2. Include a mix of conceptual, practical, and scenario-based questions.
      3. Answers should be detailed and cover key points a candidate should mention.
      
      OUTPUT FORMAT:
      Strictly a JSON array of objects:
      [
        { "question": "...", "answer": "..." }
      ]
    `;

    // Use 'pro' model for high-quality question generation
    const responseText = await generateAIResponse(prompt, { modelType: 'pro' });
    
    // Robust cleaning
    const cleanText = cleanJSON(responseText);
    
    return cleanAiResponse(cleanText);
  };

  // For subitting of form
  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      console.log("Submitting form data:", data); // Debugging log
      if (initialData) {
        // update interview data
        if (isValid){
          const aiResult = await generateAiResponse(data);

          await updateDoc(doc(db, "interviews" , initialData?.id), {
            questions: aiResult, 
            ...data,
            updateAt: serverTimestamp(),
          }).catch((error) => console.error("Update Doc Error:", error));
          //toast message
          toast.success(toastMessage.title, { description: toastMessage.description});
        }
      } else {
        // create new interview data
        if (isValid) {
          // A function generateAiresponse
          const aiResult = await generateAiResponse(data);

          await addDoc(collection(db, "interviews"), {
            ...data,
            userId,
            questions: aiResult,
            createdAt: serverTimestamp(),
          }).catch((error) => console.error("Add Doc Error:", error));

          toast.success(toastMessage.title, { description: toastMessage.description});
        }
      }

      navigate("/generate" , {replace: true});
    } catch (error) {
      console.log(error);
      toast.error("Error..", {
        description: error instanceof Error ? error.message : "Something went wrong. Please try again later",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialData) {
      form.reset({
        position: initialData.position,
        description: initialData.description,
        experience: initialData.experience,
        techStack: initialData.techStack,
      });
    }
  }, [initialData, form]);

  return (
    <div className="w-full flex-col space-y-4">
      <CustomBreadCrum
        breadCrumbPage={breadCrumbPage}
        breadCrumbItems={[{ label: "Mock Interview", link: "/generate" }]}
      />

      <div className="mt-4 flex items-center justify-between w-full">
        <Headings title={title} isSubHeading />

        {initialData && (
          <Button size={"icon"} variant={"ghost"}>
            <Trash2 className="min-w-4 min-h-4 text-red-500" />
          </Button>
        )}
      </div>

      <Separator className="my-4" />

      <div className="my-6"></div>

      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full p-8 rounded-lg flex-col flex items-start justify-start gap-6 border border-border bg-card"
        >
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Job Role / Job Position</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input
                    disabled={loading}
                    className="h-12"
                    placeholder="eg: Full Stack Developer"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Description  */}

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Job Description</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- describle your job role"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Experience */}

          <FormField
            control={form.control}
            name="experience"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Years of Experience</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input
                    type="number"
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- 5 Years"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/*Tech Stacks */}

          <FormField
            control={form.control}
            name="techStack"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Tech Stacks</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- React, Typescript..."
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Button section */}
          <div className="w-full flex items-center justify-end gap-6">
            <Button
              type="reset"
              size={"sm"}
              variant={"outline"}
              disabled={isSubmitting || loading}
            >
              Reset
            </Button>

            <Button
              type="submit"
              size={"sm"}
              disabled={isSubmitting || !isValid || loading}
            >
              {loading ? (
                <Loader className="text-gray-50 animate-spin" />
              ) : (
                actions
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};
