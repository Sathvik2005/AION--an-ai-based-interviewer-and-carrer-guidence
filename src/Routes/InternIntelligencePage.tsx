import { useState } from 'react';
import { InternIntelligenceAPI } from '@/api/internIntelligence';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

const InternIntelligencePage = () => {
  const [loading, setLoading] = useState(false);
  const [customResume, setCustomResume] = useState("");
  const [customAnswer, setCustomAnswer] = useState("");
  const [results, setResults] = useState<any>({});

  const runDemo = async () => {
    setLoading(true);
    try {
      // Use custom input if available, otherwise default to demo data
      const resumeText = customResume || "Passionate CS student with 2 internships...";
      const answerText = customAnswer || "I realized I needed to study more about DBs, so I did.";

      // 1. Care Score
      const careRes = await InternIntelligenceAPI.getCareScore({
        user_id: "demo-user",
        resume_text: resumeText,
        interview_history: [
          { attempt: 1, response_text: "I think I can do it." },
          { attempt: 2, response_text: answerText }
        ],
        roadmap_progress: {
          completed_skills: ["Python", "SQL"],
          pending_skills: ["REST APIs"]
        }
      });

      // 2. Maturity Score
      const maturityRes = await InternIntelligenceAPI.getMaturityScore({
        resume_text: resumeText,
        interview_response: answerText
      });

      // 3. Soft Skills
      const softRes = await InternIntelligenceAPI.analyzeSoftSkills({
        interview_response: answerText,
        question_complexity: "medium"
      });

      // 4. Concept Verification
      const conceptRes = await InternIntelligenceAPI.verifyConcept({
        claimed_skill: "REST APIs",
        explanation_text: answerText
      });

      // 5. Role Alignment
      const roleRes = await InternIntelligenceAPI.checkRoleAlignment({
        target_role: "Backend Intern",
        candidate_expectation_text: answerText
      });

      // 6. Coachability
      const coachRes = await InternIntelligenceAPI.assessCoachability({
        previous_feedback: "Try to be more concise.",
        new_response: answerText
      });

      // 7. Learning Velocity
      const velocityRes = InternIntelligenceAPI.getLearningVelocity({
        attempt_scores: [0.42, 0.58, 0.71]
      });

      // 8. Verdict
      const verdictRes = await InternIntelligenceAPI.getReadinessVerdict({
        care_score: careRes.care_score,
        maturity_score: maturityRes.maturity_score,
        soft_skill_score: softRes.soft_skill_score,
        technical_score: conceptRes.demonstration_score,
        role_alignment: roleRes.alignment_score,
        coachability: coachRes.coachability_score
      });

      setResults({
        care: careRes,
        maturity: maturityRes,
        soft: softRes,
        concept: conceptRes,
        role: roleRes,
        coach: coachRes,
        velocity: velocityRes,
        verdict: verdictRes
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Intern Intelligence Layer</h1>
          <p className="text-muted-foreground">Advanced behavioral & technical signal analysis</p>
        </div>
        <Button onClick={runDemo} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Run Analysis"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Resume Context (Paste Summary)</Label>
          <Textarea 
            value={customResume} 
            onChange={(e) => setCustomResume(e.target.value)} 
            placeholder="Paste resume summary here..."
          />
        </div>
        <div className="space-y-2">
          <Label>Interview Answer / Explanation</Label>
          <Textarea 
            value={customAnswer} 
            onChange={(e) => setCustomAnswer(e.target.value)} 
            placeholder="Paste a sample interview answer here..."
          />
        </div>
      </div>

      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Verdict Card */}
          <Card className="md:col-span-2 border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle>Final Readiness Verdict</CardTitle>
              <CardDescription>AI-Synthesized Recruiter Decision</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{results.verdict.verdict}</span>
                <Badge variant="outline" className="text-lg">{results.verdict.readiness_score.toFixed(2)} Score</Badge>
              </div>
              <p className="text-lg italic">"{results.verdict.human_summary}"</p>
            </CardContent>
          </Card>

          {/* Care Signal */}
          <Card>
            <CardHeader>
              <CardTitle>Care Signal Detector</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Score:</span>
                <span className="font-bold">{results.care.care_score}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{results.care.explanation}</p>
              <div className="flex flex-wrap gap-2">
                {results.care.signals.map((s: string, i: number) => (
                  <Badge key={i} variant="secondary">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Maturity Index */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Maturity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Score:</span>
                <span className="font-bold">{results.maturity.maturity_score}</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Honest Limits:</span>
                  <Badge variant={results.maturity.flags.honest_limits ? "default" : "destructive"}>
                    {results.maturity.flags.honest_limits ? "Detected" : "Missing"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Overclaiming:</span>
                  <Badge variant={!results.maturity.flags.overclaiming ? "default" : "destructive"}>
                    {results.maturity.flags.overclaiming ? "Detected" : "None"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Soft Skills */}
          <Card>
            <CardHeader>
              <CardTitle>Situational Soft Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Clarity</span>
                    <span>{(results.soft.breakdown.clarity * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={results.soft.breakdown.clarity * 100} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Structure</span>
                    <span>{(results.soft.breakdown.structure * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={results.soft.breakdown.structure * 100} />
                </div>
                <p className="text-sm mt-2 italic">"{results.soft.feedback}"</p>
              </div>
            </CardContent>
          </Card>

          {/* Concept Verification */}
          <Card>
            <CardHeader>
              <CardTitle>Concept Verification: {results.concept.skill}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Demonstration Score:</span>
                <span className="font-bold">{results.concept.demonstration_score}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{results.concept.explanation}</p>
              {results.concept.missing_concepts.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-red-500">Missing Concepts:</span>
                  <ul className="list-disc list-inside text-xs">
                    {results.concept.missing_concepts.map((c: string, i: number) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

           {/* Role Alignment */}
           <Card>
            <CardHeader>
              <CardTitle>Role Alignment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Score:</span>
                <span className="font-bold">{results.role.alignment_score}</span>
              </div>
              <p className="text-sm text-muted-foreground">{results.role.explanation}</p>
            </CardContent>
          </Card>

          {/* Coachability */}
          <Card>
            <CardHeader>
              <CardTitle>Coachability</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Score:</span>
                <span className="font-bold">{results.coach.coachability_score}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {results.coach.signals.map((s: string, i: number) => (
                  <Badge key={i} variant="outline">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

           {/* Learning Velocity */}
           <Card>
            <CardHeader>
              <CardTitle>Learning Velocity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-2">
                <span>Velocity:</span>
                <Badge>{results.velocity.learning_velocity}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{results.velocity.explanation}</p>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
};

export default InternIntelligencePage;
