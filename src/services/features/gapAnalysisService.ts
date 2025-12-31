import { isAIEnabled, aiStatusMessage } from "@/scripts";
import { SkillGraphService } from "./skillGraphService";
import { SkillGap } from "@/types/skills";

export class GapAnalysisService {

  /**
   * Analyze skills from resume text or interview answers
   */
  static async analyzeSkillGaps(
    role: string,
    userText: string, // Resume content or aggregated interview answers
    context: 'resume' | 'interview' = 'resume'
  ): Promise<{ knownSkills: string[]; missingSkills: SkillGap[] }> {
    
    const graph = SkillGraphService.getGraphForRole(role);
    if (!graph) throw new Error(`No skill graph found for role: ${role}`);

    const allSkillLabels = graph.nodes.map(n => n.label).join(", ");

    // Deterministic skill mapping (proposal-compliant, no LLM)
    const normalized = userText.toLowerCase();
    const knownSkillLabels = graph.nodes
      .map(n => n.label)
      .filter(label => normalized.includes(label.toLowerCase()));

    const missingSkills: SkillGap[] = [];
    const knownSet = new Set(knownSkillLabels.map(s => s.toLowerCase()));

    graph.nodes.forEach(node => {
      if (!knownSet.has(node.label.toLowerCase())) {
        let priority: 'high' | 'medium' | 'low' = 'low';
        if (node.category === 'core') priority = 'high';
        if (node.category === 'supporting') priority = 'medium';

        missingSkills.push({
          skillId: node.id,
          skillLabel: node.label,
          category: node.category,
          reason: this.generateReason(node.category, context),
          priority
        });
      }
    });

    if (!isAIEnabled) {
      console.warn("Gap analysis running with offline deterministic mapping:", aiStatusMessage);
    }

    return { knownSkills: knownSkillLabels, missingSkills };
  }

  private static generateReason(category: string, context: string): string {
    if (context === 'resume') {
      return category === 'core' 
        ? "Critical skill missing from resume." 
        : "Recommended to boost profile visibility.";
    } else {
      return category === 'core'
        ? "Demonstrated weakness in this core area during interview."
        : "Knowledge gap identified in supporting area.";
    }
  }
}
