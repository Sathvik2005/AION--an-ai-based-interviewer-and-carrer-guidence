import { generateAIResponse } from "@/scripts";
import { ROADMAPS, PRACTICE_PLATFORMS, COMPETITIONS, ResourceLink } from "@/data/resources";

export interface RecommendationResult {
  recommendedRoadmaps: ResourceLink[];
  recommendedPractice: ResourceLink[];
  recommendedCompetitions: ResourceLink[];
  realityMessage: string;
}

export class ResourceRecommendationService {
  
  static async getRecommendations(
    userRole: string,
    skillLevel: string, // Beginner, Intermediate, Advanced
    weaknesses: string[]
  ): Promise<RecommendationResult> {
    
    // 1. Filter Static Resources based on Role/Level
    const roadmaps = ROADMAPS.filter(r => 
      r.tags.some(t => userRole.toLowerCase().includes(t.toLowerCase())) || 
      r.id === 'dsa' // Always recommend DSA
    );

    const practice = PRACTICE_PLATFORMS.filter(p => 
      p.tags.some(t => userRole.toLowerCase().includes(t.toLowerCase())) ||
      p.tags.includes('Coding')
    );

    const competitions = COMPETITIONS; // Generally good for all

    // 2. Generate Reality Message via AI
    const prompt = `
      ACT AS: Senior Engineering Mentor.
      TASK: Write a short, brutally honest "Reality Check" message for a student.
      
      PROFILE:
      - Target Role: ${userRole}
      - Current Level: ${skillLevel}
      - Weaknesses: ${weaknesses.join(", ")}
      
      CONTEXT:
      - They want a high-paying job (12 LPA+).
      - Explain why their specific weaknesses will hurt them.
      - Be direct, not mean. No fluff.
      
      OUTPUT: Plain text, max 3 sentences.
    `;

    let realityMessage = "Focus on fundamentals. High-paying jobs require depth, not just breadth.";
    try {
      // Use 'pro' for better mentorship advice
      realityMessage = await generateAIResponse(prompt, { modelType: 'pro' });
    } catch (e) {
      console.error("AI Reality Message Failed", e);
    }

    return {
      recommendedRoadmaps: roadmaps,
      recommendedPractice: practice,
      recommendedCompetitions: competitions,
      realityMessage
    };
  }
}
