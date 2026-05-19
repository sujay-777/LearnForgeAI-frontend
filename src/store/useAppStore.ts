import { create } from 'zustand';

interface AppState {
  session_id: string;
  currentPage: string;
  streak: number;
  topicsMastered: number;
  problemsSolved: number;
  mockInterviewsDone: number;
  setPage: (page: string) => void;
  incrementStat: (stat: 'topicsMastered' | 'problemsSolved' | 'mockInterviewsDone') => void;
}

export const useAppStore = create<AppState>((set) => ({
  session_id: crypto.randomUUID(),
  currentPage: 'landing',
  streak: parseInt(localStorage.getItem('streak') || '1'),
  topicsMastered: 0,
  problemsSolved: 0,
  mockInterviewsDone: 0,
  setPage: (page) => set({ currentPage: page }),
  incrementStat: (stat) => set((state) => ({ [stat]: state[stat] + 1 }))
}));
