import client from './client';
import type { ReportEntry } from '../types/report';

export const reportsApi = {
  generate: (data: {
    student_id: string;
    session_id: string;
    checked_items: Record<string, string[]>;
    custom_items: Record<string, string[]>;
  }) => client.post<ReportEntry>('/reports/generate', data).then(r => r.data),

  getStudentReports: (studentId: string) =>
    client.get<ReportEntry[]>(`/reports/${studentId}`).then(r => r.data),

  getDetail: (reportId: string) =>
    client.get<ReportEntry>(`/reports/detail/${reportId}`).then(r => r.data),
};
