import { generateAIResponse, cleanJSON } from "@/scripts";
import {
  CareScoreInput, CareScoreOutput,
  MaturityScoreInput, MaturityScoreOutput,
  SoftSkillsInput, SoftSkillsOutput,
  ConceptVerificationInput, ConceptVerificationOutput,
  RoleAlignmentInput, RoleAlignmentOutput,
  CoachabilityInput, CoachabilityOutput,
  LearningVelocityInput, LearningVelocityOutput,
  ReadinessVerdictInput, ReadinessVerdictOutput
} from "@/types/intern-intelligence";

export class InternIntelligenceService {

  private static async getAIResponse<T>(prompt: string): Promise<T> {
    try {
      // Use 'pro' for complex psychological analysis
      const text = await generateAIResponse(prompt, { modelType: 'pro' });
      
      // Improved JSON extraction
      let jsonString = cleanJSON(text);
      
      // If there's extra text, try to find the first { and last }
      const firstBrace = jsonString.indexOf('{');
      const lastBrace = jsonString.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1) {
        jsonString = jsonString.substring(firstBrace, lastBrace + 1);
      }

      return JSON.parse(jsonString) as T;
    } catch (error) {
      console.error("AI Service Error:", error);
      throw new Error("Failed to process AI request");
    }
  }

  static async calculateCareScore(input: CareScoreInput): Promise<CareScoreOutput> {
    const prompt = `
      ACT AS: Senior Recruiter & Psychologist.
      TASK: Analyze the candidate's "Care Signal" based on their history.
      
      INPUT DATA:
      - Resume: "${input.resume_text.substring(0, 1000)}..."
      - Interview History: ${JSON.stringify(input.interview_history)}
      - Roadmap Progress: ${JSON.stringify(input.roadmap_progress)}
      
      CRITERIA:
      1. Improvement between attempts?
      2. Reflective language in responses?
      3. Consistent effort in roadmap?
      
      OUTPUT JSON ONLY:
      {
        "care_score": number (0.0-1.0),
        "signals": ["signal 1", "signal 2"],
        "explanation": "string"
      }
    `;
    return this.getAIResponse<CareScoreOutput>(prompt);
  }

  static async calculateMaturityScore(input: MaturityScoreInput): Promise<MaturityScoreOutput> {
    const prompt = `
      ACT AS: Behavioral Interviewer.
      TASK: Assess Professional Maturity.
      
      INPUT:
      - Resume: "${input.resume_text.substring(0, 1000)}..."
      - Response: "${input.interview_response}"
      
      CRITERIA:
      - Detect overclaiming vs honest limits.
      - Detect deflection vs ownership.
      
      OUTPUT JSON ONLY:
      {
        "maturity_score": number (0.0-1.0),
        "flags": {
          "overclaiming": boolean,
          "deflection": boolean,
          "honest_limits": boolean
        },
        "explanation": "string"
      }
    `;
    return this.getAIResponse<MaturityScoreOutput>(prompt);
  }

  static async analyzeSoftSkills(input: SoftSkillsInput): Promise<SoftSkillsOutput> {
    const prompt = `
      ACT AS: Communications Coach.
      TASK: Analyze soft skills under pressure.
      
      INPUT:
      - Response: "${input.interview_response}"
      - Complexity: "${input.question_complexity}"
      
      CRITERIA:
      - Clarity, Structure, Relevance.
      
      OUTPUT JSON ONLY:
      {
        "soft_skill_score": number (0.0-1.0),
        "breakdown": {
          "clarity": number (0.0-1.0),
          "structure": number (0.0-1.0),
          "relevance": number (0.0-1.0)
        },
        "feedback": "string"
      }
    `;
    return this.getAIResponse<SoftSkillsOutput>(prompt);
  }

  static async verifyConcept(input: ConceptVerificationInput): Promise<ConceptVerificationOutput> {
    const prompt = `
      ACT AS: Technical Expert.
      TASK: Verify deep understanding of "${input.claimed_skill}".
      
      EXPLANATION PROVIDED: "${input.explanation_text}"
      
      CRITERIA:
      - Does it cover core concepts?
      - Is it just buzzwords?
      
      OUTPUT JSON ONLY:
      {
        "skill": "${input.claimed_skill}",
        "demonstration_score": number (0.0-1.0),
        "missing_concepts": ["concept 1", "concept 2"],
        "explanation": "string"
      }
    `;
    return this.getAIResponse<ConceptVerificationOutput>(prompt);
  }

  static async checkRoleAlignment(input: RoleAlignmentInput): Promise<RoleAlignmentOutput> {
    const prompt = `
      ACT AS: Hiring Manager.
      TASK: Check alignment for role "${input.target_role}".
      
      CANDIDATE EXPECTATION: "${input.candidate_expectation_text}"
      
      CRITERIA:
      - Realistic understanding of daily tasks?
      - Over/Underestimation of difficulty?
      
      OUTPUT JSON ONLY:
      {
        "alignment_score": number (0.0-1.0),
        "misalignments": ["misalignment 1"],
        "explanation": "string"
      }
    `;
    return this.getAIResponse<RoleAlignmentOutput>(prompt);
  }

  static async assessCoachability(input: CoachabilityInput): Promise<CoachabilityOutput> {
    const prompt = `
      ACT AS: Mentor.
      TASK: Assess coachability.
      
      PREVIOUS FEEDBACK: "${input.previous_feedback}"
      NEW RESPONSE: "${input.new_response}"
      
      CRITERIA:
      - Was feedback applied?
      - Is correction acknowledged?
      
      OUTPUT JSON ONLY:
      {
        "coachability_score": number (0.0-1.0),
        "signals": ["signal 1"]
      }
    `;
    return this.getAIResponse<CoachabilityOutput>(prompt);
  }

  static calculateLearningVelocity(input: LearningVelocityInput): LearningVelocityOutput {
    const scores = input.attempt_scores;
    if (scores.length < 2) {
      return {
        learning_velocity: 'low',
        growth_rate: 0,
        explanation: "Insufficient data to calculate velocity."
      };
    }

    // Simple linear regression slope or just delta
    const first = scores[0];
    const last = scores[scores.length - 1];
    const growth_rate = (last - first) / (scores.length - 1);

    let velocity: 'low' | 'medium' | 'high' = 'low';
    if (growth_rate > 0.1) velocity = 'high';
    else if (growth_rate > 0.05) velocity = 'medium';

    return {
      learning_velocity: velocity,
      growth_rate: parseFloat(growth_rate.toFixed(3)),
      explanation: `Growth rate of ${(growth_rate * 100).toFixed(1)}% per attempt.`
    };
  }

  static async getReadinessVerdict(input: ReadinessVerdictInput): Promise<ReadinessVerdictOutput> {
    // Weighted calculation
    const weights = {
      care: 0.15,
      maturity: 0.15,
      soft: 0.1,
      tech: 0.3,
      alignment: 0.1,
      coachability: 0.2
    };

    const score = (
      input.care_score * weights.care +
      input.maturity_score * weights.maturity +
      input.soft_skill_score * weights.soft +
      input.technical_score * weights.tech +
      input.role_alignment * weights.alignment +
      input.coachability * weights.coachability
    );

    const prompt = `
      ACT AS: Lead Recruiter.
      TASK: Write a human summary for an intern candidate.
      
      SCORES:
      - Care: ${input.care_score}
      - Maturity: ${input.maturity_score}
      - Soft Skills: ${input.soft_skill_score}
      - Technical: ${input.technical_score}
      - Role Alignment: ${input.role_alignment}
      - Coachability: ${input.coachability}
      - FINAL WEIGHTED SCORE: ${score.toFixed(2)}
      
      OUTPUT JSON ONLY:
      {
        "readiness_score": ${score.toFixed(2)},
        "verdict": "Strong/Moderate/Weak Potential",
        "human_summary": "One sentence summary."
      }
    `;
    
    return this.getAIResponse<ReadinessVerdictOutput>(prompt);
  }
}
