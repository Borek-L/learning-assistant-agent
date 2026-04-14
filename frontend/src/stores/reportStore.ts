import { create } from 'zustand';
import type { ReportEntry } from '../types/report';
import { reportsApi } from '../api/reports';

interface ReportStore {
  currentReport: ReportEntry | null;
  reportHistory: ReportEntry[];
  isGenerating: boolean;
  error: string | null;

  generateReport: (data: {
    student_id: string;
    session_id: string;
    checked_items: Record<string, string[]>;
    custom_items: Record<string, string[]>;
  }) => Promise<void>;
  fetchHistory: (studentId: string) => Promise<void>;
  selectReport: (report: ReportEntry) => void;
  clearReport: () => void;
}

export const useReportStore = create<ReportStore>()((set) => ({
  currentReport: null,
  reportHistory: [],
  isGenerating: false,
  error: null,

  generateReport: async (data) => {
    set({ isGenerating: true, error: null });
    try {
      const report = await reportsApi.generate(data);
      set(s => ({
        currentReport: report,
        reportHistory: [...s.reportHistory, report],
        isGenerating: false,
      }));
    } catch (e) {
      set({ isGenerating: false, error: String(e) });
    }
  },

  fetchHistory: async (studentId) => {
    try {
      const history = await reportsApi.getStudentReports(studentId);
      set({ reportHistory: history });
    } catch {
      // Ignore
    }
  },

  selectReport: (report) => set({ currentReport: report }),
  clearReport: () => set({ currentReport: null }),
}));
