import { GapAnalysisService } from "@/services/features/gapAnalysisService";
import { RoadmapGeneratorService } from "@/services/features/roadmapGeneratorService";
import { SkillGraphService } from "@/services/features/skillGraphService";

/**
 * Unified API for Advanced Features
 * This acts as the "Backend Controller" in our serverless architecture.
 */
export const FeatureAPI = {
  
  /**
   * GET /api/skill-graph/:role
   */
  getSkillGraph: (role: string) => {
    return SkillGraphService.getGraphForRole(role);
  },

  /**
   * POST /api/analyze-gap
   */
  analyzeGap: async (role: string, text: string, context: 'resume' | 'interview') => {
    return await GapAnalysisService.analyzeSkillGaps(role, text, context);
  },

  /**
   * POST /api/generate-roadmap
   */
  generateRoadmap: async (role: string, text: string, context: 'resume' | 'interview') => {
    // 1. Analyze Gaps
    const analysis = await GapAnalysisService.analyzeSkillGaps(role, text, context);
    
    // 2. Generate Roadmap based on gaps
    const roadmap = RoadmapGeneratorService.generateRoadmap(role, analysis.missingSkills);
    
    return {
      analysis,
      roadmap
    };
  }
};
