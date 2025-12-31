import { generateAIResponse, cleanJSON } from "@/scripts";
import skillTaxonomy from "@/data/skillTaxonomy.json";
import { auditLogger } from "./auditLogger";

export interface ComprehensiveResumeAnalysis {
  ats_score: number;
  match_score: number;
  impact_score: number;
  formatting_score: number;
  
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

  improvements: {
    high_priority: string[];
    medium_priority: string[];
    formatting_issues: string[];
  };

  executive_summary: string;
}

export const analyzeResumeSmart = async (
  resumeText: string,
  jobDescription: string
): Promise<ComprehensiveResumeAnalysis> => {
  
  // 1. Deterministic Skill Extraction (Baseline)
  const normalizedResume = resumeText.toLowerCase();
  const normalizedJD = jobDescription.toLowerCase();

  const foundHardSkills = skillTaxonomy.hard_skills.filter(skill => 
    normalizedResume.includes(skill.toLowerCase())
  );
  const foundSoftSkills = skillTaxonomy.soft_skills.filter(skill => 
    normalizedResume.includes(skill.toLowerCase())
  );

  const jdHardSkills = skillTaxonomy.hard_skills.filter(skill => 
    normalizedJD.includes(skill.toLowerCase())
  );
  const jdSoftSkills = skillTaxonomy.soft_skills.filter(skill => 
    normalizedJD.includes(skill.toLowerCase())
  );

  // 2. AI Analysis
  const prompt = `
    ACT AS: Senior Technical Recruiter & ATS Specialist.
    TASK: Perform a deep-dive analysis of a resume against a job description.
    
    INPUT DATA:
    RESUME TEXT: "${resumeText.substring(0, 4000)}"
    JOB DESCRIPTION: "${jobDescription.substring(0, 1500)}"
    
    DETECTED SKILLS (BASELINE):
    - Hard Skills Found: ${foundHardSkills.join(", ")}
    - Missing Hard Skills (from Taxonomy): ${jdHardSkills.filter(s => !foundHardSkills.includes(s)).join(", ")}

    EVALUATION CRITERIA:
    1. ATS Score (0-100): Keyword density, standard formatting, readability.
    2. Match Score (0-100): How well the candidate fits the role requirements.
    3. Impact Score (0-100): Are achievements quantified? (e.g., "Increased X by Y%"). Use of active verbs.
    4. Formatting Score (0-100): Structure, clarity, section headers (inferred from text structure).

    OUTPUT JSON ONLY (Strict Format):
    {
      "ats_score": number,
      "match_score": number,
      "impact_score": number,
      "formatting_score": number,
      "skills_analysis": {
        "matched_hard_skills": ["skill1", "skill2"],
        "missing_hard_skills": ["critical_missing_skill1", "critical_missing_skill2"],
        "matched_soft_skills": ["soft1"],
        "missing_soft_skills": ["soft2"]
      },
      "section_feedback": {
        "summary": "Feedback on professional summary...",
        "experience": "Feedback on work experience bullets...",
        "education": "Feedback on education section...",
        "skills": "Feedback on skills section..."
      },
      "improvements": {
        "high_priority": ["Critical fix 1", "Critical fix 2"],
        "medium_priority": ["Optimization 1"],
        "formatting_issues": ["Format issue 1"]
      },
      "executive_summary": "A 2-sentence professional verdict on the candidate's fit."
    }
  `;

  try {
    // Use 'pro' model for Resume Analysis as it requires high reasoning and large context
    const text = await generateAIResponse(prompt, { modelType: 'pro' });
    
    // Robust JSON Extraction
    let jsonString = cleanJSON(text);
    const firstBrace = jsonString.indexOf('{');
    const lastBrace = jsonString.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonString = jsonString.substring(firstBrace, lastBrace + 1);
    }

    const aiData = JSON.parse(jsonString) as ComprehensiveResumeAnalysis;

    auditLogger.log("ResumeAnalyzer", "analyze_smart", { resumeLength: resumeText.length }, aiData);
    return aiData;

  } catch (e) {
    console.error("AI Analysis failed", e);
    // Fallback structure
    return {
      ats_score: 0,
      match_score: 0,
      impact_score: 0,
      formatting_score: 0,
      skills_analysis: {
        matched_hard_skills: foundHardSkills,
        missing_hard_skills: jdHardSkills.filter(s => !foundHardSkills.includes(s)),
        matched_soft_skills: foundSoftSkills,
        missing_soft_skills: jdSoftSkills.filter(s => !foundSoftSkills.includes(s))
      },
      section_feedback: {
        summary: "Could not analyze.",
        experience: "Could not analyze.",
        education: "Could not analyze.",
        skills: "Could not analyze."
      },
      improvements: {
        high_priority: ["AI Service Unavailable. Please try again."],
        medium_priority: [],
        formatting_issues: []
      },
      executive_summary: "Analysis failed due to technical error."
    };
  }
};