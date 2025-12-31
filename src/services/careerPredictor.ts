import careerPaths from "@/data/careerPaths.json";
import { auditLogger } from "./auditLogger";

interface CareerPathPrediction {
  role: string;
  match_percentage: number; // Renamed from confidence to match UI
  reasoning: string; // Renamed from reason
  missing_skills: string[];
}

// Matches the UI's expected interface
export interface CareerGuidanceResult {
  next_roles: CareerPathPrediction[];
  skill_gap_analysis: {
    missing_skills: string[];
    recommended_skills: string[];
  };
  learning_path: {
    step: string;
    description: string;
    resources: string[];
  }[];
  quiz_questions: {
    question: string;
    options: string[];
    correct_answer: string;
    explanation: string;
  }[];
}

export const predictCareerPath = async (
  skills: string[],
  resumeSummary: string,
  personalityText: string
): Promise<CareerGuidanceResult> => {
  const _resumeSummaryLength = resumeSummary.length; // referenced to avoid unused warning
  
  // 1. Deterministic Personality & Skill Normalization (no LLM)
  const normalized_skills = Array.from(new Set(skills.map((s) => s.trim().toLowerCase())));

  const traitLexicon = [
    "analytical","collaborative","creative","detail-oriented","organized","proactive","curious","resilient","empathetic"
  ];
  const lowerPersonality = personalityText.toLowerCase();
  const traits = traitLexicon.filter((t) => lowerPersonality.includes(t)).slice(0, 3);

  const userProfile = { traits, normalized_skills };

  // 2. Deterministic Scoring against Career Paths
  const scoredPaths = careerPaths.map(path => {
    const pathSkills = path.required_skills.map(s => s.toLowerCase());
    const userSkills = userProfile.normalized_skills.map((s: string) => s.toLowerCase());
    
    const matchingSkills = pathSkills.filter(s => userSkills.includes(s));
    const skillScore = (matchingSkills.length / pathSkills.length) * 100;

    const pathTraits = path.traits.map(t => t.toLowerCase());
    const userTraits = userProfile.traits.map((t: string) => t.toLowerCase());
    const matchingTraits = pathTraits.filter(t => userTraits.some(ut => ut.includes(t) || t.includes(ut)));
    const traitScore = (matchingTraits.length > 0 ? (matchingTraits.length / pathTraits.length) : 0.5) * 100;

    const growthScore = path.growth_trend * 100;

    const finalScore = (skillScore * 0.6) + (traitScore * 0.25) + (growthScore * 0.15);

    return {
      role: path.role,
      match_percentage: Math.round(finalScore),
      reasoning: `Matches ${matchingSkills.length} skills and aligns with ${matchingTraits.length} personality traits.`,
      missing_skills: pathSkills.filter(s => !userSkills.includes(s))
    };
  });

  const topPaths = scoredPaths.sort((a, b) => b.match_percentage - a.match_percentage).slice(0, 3);

  // 3. Deterministic Learning Path & Quiz (proposal-compliant, no AI)
  const topRole = topPaths[0];
  const topMissing = topRole.missing_skills.slice(0, 5);

  const learning_path = topMissing.map((skill, idx) => ({
    step: `Step ${idx + 1}`,
    description: `Learn and practice ${skill} with a small project or exercise.`,
    resources: [] as string[],
  }));

  const quiz_questions = topMissing.slice(0, 3).map((skill) => ({
    question: `Name one key concept or best practice in ${skill}.`,
    options: [],
    correct_answer: "Varies",
    explanation: `Ensure you can articulate fundamentals of ${skill}.`,
  }));

  const enrichmentData = { learning_path, quiz_questions };

  const result: CareerGuidanceResult = {
    next_roles: topPaths,
    skill_gap_analysis: {
      missing_skills: topRole.missing_skills,
      recommended_skills: topRole.missing_skills // Simplified for now
    },
    learning_path: enrichmentData.learning_path,
    quiz_questions: enrichmentData.quiz_questions
  };

  auditLogger.log(
    "Module B - Career Predictor",
    "predict_career_path",
    { skillsCount: skills.length },
    result,
    { topScore: topPaths[0]?.match_percentage },
    0.85
  );

  return result;
};