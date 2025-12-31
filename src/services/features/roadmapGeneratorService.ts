import { SkillGraphService } from "./skillGraphService";
import { PersonalizedRoadmap, RoadmapMilestone, SkillGap, SkillGraph } from "@/types/skills";

export class RoadmapGeneratorService {

  /**
   * Generate a personalized learning roadmap
   */
  static generateRoadmap(
    role: string,
    missingSkills: SkillGap[]
  ): PersonalizedRoadmap {
    
    const graph = SkillGraphService.getGraphForRole(role);
    if (!graph) throw new Error("Graph not found");

    // 1. Get full learning path (topological sort)
    const fullPath = SkillGraphService.getLearningPath(graph);

    // 2. Filter path to only include missing skills
    const missingIds = new Set(missingSkills.map(s => s.skillId));
    const learningQueue = fullPath.filter(node => missingIds.has(node.id));

    // 3. Group into weeks (Simple heuristic: 2-3 skills per week)
    const milestones: RoadmapMilestone[] = [];
    const SKILLS_PER_WEEK = 3;
    let currentWeek = 1;

    for (let i = 0; i < learningQueue.length; i += SKILLS_PER_WEEK) {
      const weekSkills = learningQueue.slice(i, i + SKILLS_PER_WEEK);
      
      milestones.push({
        week: currentWeek,
        title: `Phase ${currentWeek}: ${weekSkills[0].label} & More`,
        skills: weekSkills,
        goals: weekSkills.map(s => `Master concepts of ${s.label}`)
      });
      
      currentWeek++;
    }

    return {
      role,
      generatedAt: new Date(),
      currentLevel: this.determineLevel(graph, missingSkills),
      milestones,
      missingSkills
    };
  }

  private static determineLevel(graph: SkillGraph, missingSkills: SkillGap[]): string {
    const totalSkills = graph.nodes.length;
    const missingCount = missingSkills.length;
    const knownCount = totalSkills - missingCount;
    const percentage = (knownCount / totalSkills) * 100;

    if (percentage > 80) return "Advanced";
    if (percentage > 40) return "Intermediate";
    return "Beginner";
  }
}
