import { create } from 'zustand';
import { AgentState } from '../types/agent';

interface AgentStore {
  agents: Record<number, AgentState>;
  setActiveAgent: (id: number) => void;
  setAgentProgress: (id: number, progress: number) => void;
  completeAgent: (id: number) => void;
}

const initialAgents: Record<number, AgentState> = {
  1: { id: 1, name: 'Roadmap Architect', isActive: false, isComplete: false, progress: 0 },
  2: { id: 2, name: 'DSA Visualizer', isActive: false, isComplete: false, progress: 0 },
  3: { id: 3, name: 'Coding IDE Coach', isActive: false, isComplete: false, progress: 0 },
  4: { id: 4, name: 'System Design Pro', isActive: false, isComplete: false, progress: 0 },
  5: { id: 5, name: 'Mock Interviewer', isActive: false, isComplete: false, progress: 0 },
};

export const useAgentStore = create<AgentStore>((set) => ({
  agents: initialAgents,
  setActiveAgent: (id) => set((state) => {
    const newAgents = { ...state.agents };
    Object.keys(newAgents).forEach(k => newAgents[Number(k)].isActive = false);
    if (newAgents[id]) newAgents[id].isActive = true;
    return { agents: newAgents };
  }),
  setAgentProgress: (id, progress) => set((state) => ({
    agents: { ...state.agents, [id]: { ...state.agents[id], progress } }
  })),
  completeAgent: (id) => set((state) => ({
    agents: { ...state.agents, [id]: { ...state.agents[id], isComplete: true, progress: 100 } }
  }))
}));
