export interface CareScoreInput {
  user_id: string;
  resume_text: string;
  interview_history: {
    attempt: number;
    response_text: string;
  }[];
  roadmap_progress: {
    completed_skills: string[];
    pending_skills: string[];
  };
}

export interface CareScoreOutput {
  care_score: number;
  signals: string[];
  explanation: string;
}

export interface MaturityScoreInput {
  resume_text: string;
  interview_response: string;
}

export interface MaturityScoreOutput {
  maturity_score: number;
  flags: {
    overclaiming: boolean;
    deflection: boolean;
    honest_limits: boolean;
  };
  explanation: string;
}

export interface SoftSkillsInput {
  interview_response: string;
  question_complexity: 'low' | 'medium' | 'high';
}

export interface SoftSkillsOutput {
  soft_skill_score: number;
  breakdown: {
    clarity: number;
    structure: number;
    relevance: number;
  };
  feedback: string;
}

export interface ConceptVerificationInput {
  claimed_skill: string;
  explanation_text: string;
}

export interface ConceptVerificationOutput {
  skill: string;
  demonstration_score: number;
  missing_concepts: string[];
  explanation: string;
}

export interface RoleAlignmentInput {
  target_role: string;
  candidate_expectation_text: string;
}

export interface RoleAlignmentOutput {
  alignment_score: number;
  misalignments: string[];
  explanation: string;
}

export interface CoachabilityInput {
  previous_feedback: string;
  new_response: string;
}

export interface CoachabilityOutput {
  coachability_score: number;
  signals: string[];
}

export interface LearningVelocityInput {
  attempt_scores: number[];
}

export interface LearningVelocityOutput {
  learning_velocity: 'low' | 'medium' | 'high';
  growth_rate: number;
  explanation: string;
}

export interface ReadinessVerdictInput {
  care_score: number;
  maturity_score: number;
  soft_skill_score: number;
  technical_score: number;
  role_alignment: number;
  coachability: number;
}

export interface ReadinessVerdictOutput {
  readiness_score: number;
  verdict: string;
  human_summary: string;
}
