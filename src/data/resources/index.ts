export interface ResourceLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'roadmap' | 'practice' | 'competition';
  tags: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  relevance: string; // "Why this matters"
}

export const ROADMAPS: ResourceLink[] = [
  {
    id: 'frontend',
    title: 'Frontend Developer',
    description: 'Step-by-step guide to becoming a modern frontend developer.',
    url: 'https://roadmap.sh/frontend',
    category: 'roadmap',
    tags: ['Frontend', 'Web', 'React'],
    difficulty: 'Beginner',
    relevance: 'Essential for product roles. Focus on React/Vue depth, not just HTML/CSS.'
  },
  {
    id: 'backend',
    title: 'Backend Developer',
    description: 'Server-side programming, databases, and API design.',
    url: 'https://roadmap.sh/backend',
    category: 'roadmap',
    tags: ['Backend', 'API', 'DB'],
    difficulty: 'Intermediate',
    relevance: 'High-value skill. Companies pay for scalable API design and DB optimization.'
  },
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    description: 'Mastering both client-side and server-side development.',
    url: 'https://roadmap.sh/full-stack',
    category: 'roadmap',
    tags: ['Fullstack', 'Web'],
    difficulty: 'Advanced',
    relevance: 'Most versatile role. Startups value this highly for early-stage hires.'
  },
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    description: 'Core computer science concepts for interviews.',
    url: 'https://roadmap.sh/datastructures-and-algorithms',
    category: 'roadmap',
    tags: ['CS', 'Interview'],
    difficulty: 'Intermediate',
    relevance: 'The primary filter for 12 LPA+ roles. Non-negotiable for product companies.'
  },
  {
    id: 'devops',
    title: 'DevOps Roadmap',
    description: 'Operations, CI/CD, and cloud infrastructure.',
    url: 'https://roadmap.sh/devops',
    category: 'roadmap',
    tags: ['Ops', 'Cloud'],
    difficulty: 'Advanced',
    relevance: 'Critical for scaling. High demand, low supply role in India.'
  }
];

export const PRACTICE_PLATFORMS: ResourceLink[] = [
  {
    id: 'leetcode',
    title: 'LeetCode',
    description: 'The standard for technical interview prep.',
    url: 'https://leetcode.com/',
    category: 'practice',
    tags: ['Coding', 'DSA'],
    difficulty: 'Advanced',
    relevance: 'Directly mimics interview questions of top product companies.'
  },
  {
    id: 'frontend-mentor',
    title: 'Frontend Mentor',
    description: 'Real-world frontend challenges.',
    url: 'https://www.frontendmentor.io/',
    category: 'practice',
    tags: ['Frontend', 'Design'],
    difficulty: 'Intermediate',
    relevance: 'Builds portfolio-worthy projects, not just tutorials.'
  },
  {
    id: 'kaggle',
    title: 'Kaggle',
    description: 'Data science competitions and datasets.',
    url: 'https://www.kaggle.com/',
    category: 'practice',
    tags: ['ML', 'Data'],
    difficulty: 'Advanced',
    relevance: 'Top rank here is a direct hiring signal for Data Science roles.'
  }
];

export const COMPETITIONS: ResourceLink[] = [
  {
    id: 'devpost',
    title: 'Devpost',
    description: 'The home of hackathons.',
    url: 'https://devpost.com/',
    category: 'competition',
    tags: ['Hackathon', 'Project'],
    difficulty: 'Intermediate',
    relevance: 'Winning here proves you can build under pressure. Huge resume boost.'
  },
  {
    id: 'codeforces',
    title: 'Codeforces',
    description: 'Competitive programming contests.',
    url: 'https://codeforces.com/',
    category: 'competition',
    tags: ['CP', 'DSA'],
    difficulty: 'Advanced',
    relevance: 'High ratings here (Candidate Master+) guarantee interview shortlists.'
  }
];
