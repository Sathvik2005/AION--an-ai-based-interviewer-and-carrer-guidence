import { useState } from "react";
import { toast } from "sonner";
import { Loader, Sparkles, CheckCircle, XCircle } from "lucide-react";
import Containers from "@/components/Containers";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { localAnalyzeResume, LocalAnalysisResult } from "@/services/localResumeAnalyzer";

const ResumeAnalysisPage = () => {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<LocalAnalysisResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processResume(file);
    }
  };

  const processResume = async (file: File) => {
    setIsProcessing(true);
    try {
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        const text = await file.text();
        setResumeText(text);
        toast.success("Resume loaded successfully");
      } else {
        toast.info("For PDF/DOCX files, please copy and paste the text manually for best results.", {
          duration: 5000,
        });
      }
    } catch (error) {
      console.error("Error processing resume:", error);
      toast.error("Failed to read file");
    } finally {
      setIsProcessing(false);
    }
  };

  const analyzeResume = async () => {
    if (!resumeText) {
      toast.error("Please upload a resume or paste text first");
      return;
    }
    if (!jobDescription) {
      toast.error("Please enter a job description");
      return;
    }

    setIsAnalyzing(true);
    try {
      // Simulate a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const result = localAnalyzeResume(resumeText, jobDescription);
      setAnalysisResult(result);
      toast.success("Analysis complete!");
    } catch (error) {
      console.error("Error analyzing resume:", error);
      toast.error("Failed to analyze resume");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="py-12 min-h-screen bg-background">
      <Containers>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Resume Analysis</h1>
          <p className="text-muted-foreground">Upload your resume and job description to get AI feedback.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
              <h2 className="text-xl font-semibold mb-4 text-foreground">1. Upload Resume</h2>
              <div className="space-y-4">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                  <Label htmlFor="resume">Resume File (TXT, PDF, DOCX)</Label>
                  <Input id="resume" type="file" accept=".txt,.pdf,.docx" onChange={handleFileChange} />
                </div>
                
                {isProcessing && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Loader className="mr-2 h-4 w-4 animate-spin" /> Processing file...
                  </div>
                )}

                {resumeText && (
                  <div className="p-3 bg-muted/50 rounded border border-border text-xs text-muted-foreground max-h-32 overflow-y-auto">
                    <p className="font-semibold mb-1 text-foreground">Preview:</p>
                    {resumeText.substring(0, 200)}...
                  </div>
                )}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or paste text
                    </span>
                  </div>
                </div>

                <div className="grid w-full gap-1.5">
                  <Label htmlFor="manual-resume">Manual Resume Text</Label>
                  <Textarea 
                    id="manual-resume" 
                    placeholder="Paste your resume content here if upload fails..." 
                    className="min-h-[100px]"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
                </div>              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
              <h2 className="text-xl font-semibold mb-4 text-foreground">2. Job Description</h2>
              <div className="space-y-4">
                <Textarea 
                  placeholder="Paste job description here..." 
                  className="min-h-[200px]"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
                <Button onClick={analyzeResume} disabled={isAnalyzing || !resumeText || !jobDescription} className="w-full">
                  {isAnalyzing ? (
                    <>
                      <Loader className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      Generate Analysis
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8">
            {analysisResult ? (
              <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
                
                {/* Executive Summary */}
                <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2">
                    <Sparkles className="h-5 w-5" /> Executive Summary
                  </h3>
                  <p className="text-foreground text-sm leading-relaxed">
                    {analysisResult.executive_summary}
                  </p>
                </div>

                {/* Score Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-muted/50 rounded-lg border border-border flex flex-col items-center justify-center text-center">
                    <div className="text-3xl font-bold text-primary">{analysisResult.ats_score}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase mt-1">ATS Score</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg border border-border flex flex-col items-center justify-center text-center">
                    <div className="text-3xl font-bold text-blue-600">{analysisResult.match_score}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Role Match</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg border border-border flex flex-col items-center justify-center text-center">
                    <div className="text-3xl font-bold text-green-600">{analysisResult.impact_score}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Impact</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg border border-border flex flex-col items-center justify-center text-center">
                    <div className="text-3xl font-bold text-purple-600">{analysisResult.formatting_score}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Formatting</p>
                  </div>
                </div>

                <Tabs defaultValue="improvements" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 mb-6">
                    <TabsTrigger value="improvements">Improvements</TabsTrigger>
                    <TabsTrigger value="skills">Skill Gap</TabsTrigger>
                    <TabsTrigger value="feedback">Detailed Feedback</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="improvements" className="space-y-6">
                    {/* High Priority */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                        <XCircle className="h-4 w-4" /> Critical Fixes (High Priority)
                      </h4>
                      <ul className="space-y-2">
                        {analysisResult.improvements?.high_priority?.map((item: string, i: number) => (
                          <li key={i} className="text-sm text-foreground p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-md">
                            {item}
                          </li>
                        ))}
                        {(!analysisResult.improvements?.high_priority || analysisResult.improvements.high_priority.length === 0) && (
                          <li className="text-sm text-muted-foreground italic">No critical issues found. Great job!</li>
                        )}
                      </ul>
                    </div>

                    {/* Medium Priority */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" /> Optimizations (Medium Priority)
                      </h4>
                      <ul className="space-y-2">
                        {analysisResult.improvements?.medium_priority?.map((item: string, i: number) => (
                          <li key={i} className="text-sm text-foreground p-3 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-md">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </TabsContent>

                  <TabsContent value="skills" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10 rounded-lg">
                        <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
                          <XCircle className="h-4 w-4" /> Missing Hard Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.skills_analysis?.missing_hard_skills?.length > 0 ? (
                            analysisResult.skills_analysis.missing_hard_skills.map((skill: string, i: number) => (
                              <span key={i} className="px-2 py-1 bg-white dark:bg-black/20 rounded text-xs border border-red-100 dark:border-red-800 text-red-600 dark:text-red-300">
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">None detected</span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/10 rounded-lg">
                        <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" /> Matched Hard Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.skills_analysis?.matched_hard_skills?.length > 0 ? (
                            analysisResult.skills_analysis.matched_hard_skills.map((skill: string, i: number) => (
                              <span key={i} className="px-2 py-1 bg-white dark:bg-black/20 rounded text-xs border border-green-100 dark:border-green-800 text-green-600 dark:text-green-300">
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">None detected</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="feedback" className="space-y-4">
                    <div className="space-y-4">
                      <div className="p-4 border rounded-md bg-muted/30">
                        <h4 className="font-semibold text-sm mb-1">Professional Summary</h4>
                        <p className="text-sm text-muted-foreground">{analysisResult.section_feedback?.summary}</p>
                      </div>
                      <div className="p-4 border rounded-md bg-muted/30">
                        <h4 className="font-semibold text-sm mb-1">Work Experience</h4>
                        <p className="text-sm text-muted-foreground">{analysisResult.section_feedback?.experience}</p>
                      </div>
                      <div className="p-4 border rounded-md bg-muted/30">
                        <h4 className="font-semibold text-sm mb-1">Education</h4>
                        <p className="text-sm text-muted-foreground">{analysisResult.section_feedback?.education}</p>
                      </div>
                      <div className="p-4 border rounded-md bg-muted/30">
                        <h4 className="font-semibold text-sm mb-1">Skills Section</h4>
                        <p className="text-sm text-muted-foreground">{analysisResult.section_feedback?.skills}</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-border rounded-lg bg-muted/10 min-h-[400px]">
                <Sparkles className="h-12 w-12 mb-4 text-muted-foreground/50" />
                <h3 className="font-semibold text-lg text-foreground">Ready to Analyze</h3>
                <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                  Upload your resume and job description to see the results here.
                </p>
              </div>
            )}
          </div>
        </div>
      </Containers>
    </div>
  );
};

export default ResumeAnalysisPage;
