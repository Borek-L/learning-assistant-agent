export interface SubjectReport {
  name: string;
  completion_rate: number;
  mastery_level: number;
}

export interface ReportData {
  subjects: SubjectReport[];
  overall_completion: number;
  trend: string;
}

export interface ReportEntry {
  id: string;
  student_id: string;
  timestamp: string;
  student_info: Record<string, string>;
  progress_input: Record<string, string[]>;
  custom_items: Record<string, string[]>;
  report_data: ReportData;
  report_text: string;
}
