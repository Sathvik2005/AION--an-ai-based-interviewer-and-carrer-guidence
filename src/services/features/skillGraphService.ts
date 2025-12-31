import backendDeveloperGraph from '@/data/skill-graphs/backend-developer.json';
import { SkillGraph, SkillNode } from '@/types/skills';

// Map of available graphs
const GRAPHS: Record<string, SkillGraph> = {
  'backend-developer': backendDeveloperGraph as SkillGraph,
  // Add more roles here as needed
};

export class SkillGraphService {
  
  /**
   * Load a skill graph for a specific role
   */
  static getGraphForRole(roleId: string): SkillGraph | null {
    // Normalize role ID (e.g., "Backend Developer" -> "backend-developer")
    const normalizedId = roleId.toLowerCase().replace(/\s+/g, '-');
    return GRAPHS[normalizedId] || GRAPHS['backend-developer']; // Fallback for demo
  }

  /**
   * Get all dependencies for a specific skill
   */
  static getDependencies(graph: SkillGraph, skillId: string): SkillNode[] {
    const skill = graph.nodes.find(n => n.id === skillId);
    if (!skill) return [];
    
    return graph.nodes.filter(n => skill.dependencies.includes(n.id));
  }

  /**
   * Topological sort to determine learning order
   */
  static getLearningPath(graph: SkillGraph): SkillNode[] {
    const visited = new Set<string>();
    const result: SkillNode[] = [];

    const visit = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      
      const node = graph.nodes.find(n => n.id === nodeId);
      if (!node) return;

      // Visit dependencies first
      node.dependencies.forEach(depId => visit(depId));

      visited.add(nodeId);
      result.push(node);
    };

    graph.nodes.forEach(node => visit(node.id));
    return result;
  }
}
