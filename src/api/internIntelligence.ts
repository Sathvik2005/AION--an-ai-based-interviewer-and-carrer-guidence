import { InternIntelligenceService } from "@/services/features/internIntelligenceService";
import {
  CareScoreInput,
  MaturityScoreInput,
  SoftSkillsInput,
  ConceptVerificationInput,
  RoleAlignmentInput,
  CoachabilityInput,
  LearningVelocityInput,
  ReadinessVerdictInput
} from "@/types/intern-intelligence";

export const InternIntelligenceAPI = {
  
  getCareScore: async (input: CareScoreInput) => {
    return await InternIntelligenceService.calculateCareScore(input);
  },

  getMaturityScore: async (input: MaturityScoreInput) => {
    return await InternIntelligenceService.calculateMaturityScore(input);
  },

  analyzeSoftSkills: async (input: SoftSkillsInput) => {
    return await InternIntelligenceService.analyzeSoftSkills(input);
  },

  verifyConcept: async (input: ConceptVerificationInput) => {
    return await InternIntelligenceService.verifyConcept(input);
  },

  checkRoleAlignment: async (input: RoleAlignmentInput) => {
    return await InternIntelligenceService.checkRoleAlignment(input);
  },

  assessCoachability: async (input: CoachabilityInput) => {
    return await InternIntelligenceService.assessCoachability(input);
  },

  getLearningVelocity: (input: LearningVelocityInput) => {
    return InternIntelligenceService.calculateLearningVelocity(input);
  },

  getReadinessVerdict: async (input: ReadinessVerdictInput) => {
    return await InternIntelligenceService.getReadinessVerdict(input);
  }
};
