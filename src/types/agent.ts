export interface AgentState {
  id: number;
  name: string;
  isActive: boolean;
  isComplete: boolean;
  progress: number;
}

export interface StreamEvent {
  type: 'agent_start' | 'token' | 'agent_complete' | 'error';
  agent?: number;
  content?: string;
  message?: string;
}
