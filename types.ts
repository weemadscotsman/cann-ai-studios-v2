export interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  role: string;
  tools: string[];
  estimatedTime: string;
  estimatedCost: string;
  checklist: string[];
}

export interface Risk {
  risk: string;
  mitigation: string;
}

export interface Role {
  title: string;
  count: string; // e.g. "2 Senior Devs" or "1 Manager"
  description: string;
  responsibilities: string[];
}

export interface WorkflowData {
  title: string;
  industry: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  totalDuration: string;
  budget: string;
  
  // New comprehensive fields
  executiveSummary: string;
  monetizationStrategy: string; // New: How this makes money
  profitabilityTimeframe: string; // New: When it breaks even
  keyObjectives: string[];
  kpis: string[];
  risks: Risk[];
  roles: Role[];
  
  steps: WorkflowStep[];
}

export interface IndustryOption {
  id: string;
  name: string;
  icon: string;
  category: string;
  description: string;
}

export interface SavedWorkflow {
  id: string;
  data: WorkflowData;
  createdAt: number;
}

export enum AppState {
  SELECTION = 'SELECTION',
  INPUT = 'INPUT',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
  SAVED_LIST = 'SAVED_LIST'
}