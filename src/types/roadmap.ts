export interface RoadmapNodeData {
  id: string;
  label: string;
  status: 'not_started' | 'in_progress' | 'complete';
  phase: string;
}

export interface RoadmapPhase {
  name: string;
  duration_weeks: number;
  daily_hours: number;
  topics: string[];
  milestone: string;
  resources: { name: string; url: string }[];
}

export interface WeeklySchedule {
  week: number;
  monday_to_sunday: string[];
  leetcode_problems: string[];
  master_concept: string;
}

export interface RoadmapData {
  phases: RoadmapPhase[];
  weekly_schedule: WeeklySchedule[];
  reactflow_nodes: any[];
  reactflow_edges: any[];
  total_weeks: number;
  daily_hours: number;
}

export interface UserProfile {
  name: string;
  currentSkills: string[];
  targetRole: string;
  targetCompanies: string[];
  timeAvailable: number;
  collegeYear: string;
  weakAreas: string[];
}
