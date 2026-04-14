import { create } from 'zustand';
import type { ProgressConfig } from '../types/progress';
import { progressApi } from '../api/progress';

interface ProgressStore {
  config: ProgressConfig;
  checkedItems: Record<string, string[]>;
  customItems: Record<string, string[]>;
  isLoading: boolean;

  fetchConfig: (subjectGroup?: string) => Promise<void>;
  toggleItem: (subject: string, item: string) => void;
  setCustomItems: (subject: string, items: string[]) => void;
  resetChecked: () => void;
}

export const useProgressStore = create<ProgressStore>()((set) => ({
  config: {},
  checkedItems: {},
  customItems: {},
  isLoading: false,

  fetchConfig: async (subjectGroup) => {
    set({ isLoading: true });
    try {
      const config = await progressApi.getConfig(subjectGroup);
      set({ config });
    } finally {
      set({ isLoading: false });
    }
  },

  toggleItem: (subject, item) => {
    set(s => {
      const current = s.checkedItems[subject] || [];
      const exists = current.includes(item);
      return {
        checkedItems: {
          ...s.checkedItems,
          [subject]: exists ? current.filter(i => i !== item) : [...current, item],
        },
      };
    });
  },

  setCustomItems: (subject, items) => {
    set(s => ({
      customItems: { ...s.customItems, [subject]: items },
    }));
  },

  resetChecked: () => {
    set({ checkedItems: {}, customItems: {} });
  },
}));
