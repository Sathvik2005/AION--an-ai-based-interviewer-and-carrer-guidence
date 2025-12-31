export type SkillCategory = 'core' | 'supporting' | 'optional' | 'advanced';

export interface SkillNode {
  id: string;
  label: string;
  category: SkillCategory;
  description: string;
  dependencies: string[]; // IDs of prerequisite skills
}

export interface SkillGraph {
  role: string;
  version: string;
  nodes: SkillNode[];
}

export interface SkillGap {
  skillId: string;
  skillLabel: string;
  category: SkillCategory;
  reason: string; // "Required for role", "Prerequisite for X"
  priority: 'high' | 'medium' | 'low';
}

export interface RoadmapMilestone {
  week: number;
  title: string;
  skills: SkillNode[];
  goals: string[];
}

export interface PersonalizedRoadmap {
  role: string;
  generatedAt: Date;
  currentLevel: string; // "Beginner", "Intermediate", "Advanced"
  milestones: RoadmapMilestone[];
  missingSkills: SkillGap[];
}

export interface EvaluationMetric {
  metric: string;
  score: number; // 0-100
  trend: 'up' | 'down' | 'stable';
  details: string;
}
