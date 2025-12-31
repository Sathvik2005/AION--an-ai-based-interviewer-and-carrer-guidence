import skillTaxonomy from "@/data/skillTaxonomy.json";

export interface LocalAnalysisResult {
  executive_summary: string;
  ats_score: number;
  match_score: number;
  impact_score: number;
  formatting_score: number;
  improvements: {
    high_priority: string[];
    medium_priority: string[];
  };
  skills_analysis: {
    matched_hard_skills: string[];
    missing_hard_skills: string[];
    matched_soft_skills: string[];
    missing_soft_skills: string[];
  };
  section_feedback: {
    summary: string;
    experience: string;
    education: string;
    skills: string;
  };
}

export const localAnalyzeResume = (
  resumeText: string,
  jobDescription: string
): LocalAnalysisResult => {
  const normalizedResume = resumeText.toLowerCase();
  const normalizedJD = jobDescription.toLowerCase();

  // 1. Skill Extraction & Matching
  const jdHardSkills = skillTaxonomy.hard_skills.filter((skill) =>
    normalizedJD.includes(skill.toLowerCase())
  );
  
  const matchedHardSkills = jdHardSkills.filter((skill) =>
    normalizedResume.includes(skill.toLowerCase())
  );

  const missingHardSkills = jdHardSkills.filter(
    (skill) => !normalizedResume.includes(skill.toLowerCase())
  );

  const matchedSoftSkills = skillTaxonomy.soft_skills.filter((skill) =>
    normalizedResume.includes(skill.toLowerCase())
  );

  // 2. Scoring Logic
  // Match Score: Based on percentage of JD skills found in resume
  const matchPercentage = jdHardSkills.length > 0 
    ? (matchedHardSkills.length / jdHardSkills.length) * 100 
    : 70; // Default if no skills found in JD
  
  const matchScore = Math.round(matchPercentage);

  // ATS Score: Based on keyword density, length, and structure
  let atsScore = 60; // Base score
  if (matchedHardSkills.length > 2) atsScore += 10;
  if (matchedHardSkills.length > 5) atsScore += 10;
  if (resumeText.length > 500) atsScore += 10;
  if (resumeText.length > 1000) atsScore += 10;
  atsScore = Math.min(100, atsScore);

  // Impact Score: Check for action verbs and numbers
  const actionVerbs = ["led", "developed", "created", "managed", "increased", "reduced", "optimized", "achieved"];
  const numbersPattern = /\d+%|\$\d+|\d+x/g;
  
  const verbCount = actionVerbs.filter(verb => normalizedResume.includes(verb)).length;
  const numberCount = (resumeText.match(numbersPattern) || []).length;
  
  let impactScore = 50;
  if (verbCount > 3) impactScore += 20;
  if (numberCount > 2) impactScore += 20;
  if (matchedSoftSkills.length > 2) impactScore += 10;
  impactScore = Math.min(100, impactScore);

  // Formatting Score (Heuristic based on text structure)
  // Hard to judge purely on text, but we can check for section headers
  const sections = ["experience", "education", "skills", "summary", "projects"];
  const foundSections = sections.filter(section => normalizedResume.includes(section));
  let formattingScore = 50;
  if (foundSections.length >= 3) formattingScore += 30;
  if (resumeText.length > 200 && resumeText.length < 5000) formattingScore += 20;
  formattingScore = Math.min(100, formattingScore);

  // 3. Feedback Generation
  const highPriorityImprovements = [];
  const mediumPriorityImprovements = [];

  if (matchScore < 70) {
    highPriorityImprovements.push("Your resume is missing key technical skills mentioned in the job description.");
  }
  if (impactScore < 70) {
    highPriorityImprovements.push("Quantify your achievements using numbers (e.g., 'Increased sales by 20%').");
  }
  if (foundSections.length < 3) {
    highPriorityImprovements.push("Ensure you have clear sections for Experience, Education, and Skills.");
  }
  if (missingHardSkills.length > 0) {
    mediumPriorityImprovements.push(`Consider adding these skills if you possess them: ${missingHardSkills.slice(0, 3).join(", ")}.`);
  }
  if (verbCount < 3) {
    mediumPriorityImprovements.push("Use more strong action verbs (e.g., Led, Developed, Architected) to start bullet points.");
  }

  // 4. Executive Summary Generation
  const summary = `This resume scores ${atsScore}/100 on our ATS scale. It matches ${matchScore}% of the requirements for the provided job description. You have demonstrated strength in ${matchedHardSkills.slice(0, 3).join(", ") || "general areas"}, but there are gaps in ${missingHardSkills.slice(0, 3).join(", ") || "specific technical requirements"}. Focusing on quantifying your impact will significantly improve your profile.`;

  return {
    executive_summary: summary,
    ats_score: atsScore,
    match_score: matchScore,
    impact_score: impactScore,
    formatting_score: formattingScore,
    improvements: {
      high_priority: highPriorityImprovements.length > 0 ? highPriorityImprovements : ["No critical issues found."],
      medium_priority: mediumPriorityImprovements.length > 0 ? mediumPriorityImprovements : ["Review formatting for better readability."],
    },
    skills_analysis: {
      matched_hard_skills: matchedHardSkills,
      missing_hard_skills: missingHardSkills,
      matched_soft_skills: matchedSoftSkills,
      missing_soft_skills: [],
    },
    section_feedback: {
      summary: "Ensure your summary is concise (3-4 lines) and tailored to the specific role.",
      experience: "Use the STAR method (Situation, Task, Action, Result) for your experience bullet points.",
      education: "Keep education concise. If you have work experience, move education below it.",
      skills: "Group skills logically (e.g., Languages, Frameworks, Tools) for better readability.",
    },
  };
};
