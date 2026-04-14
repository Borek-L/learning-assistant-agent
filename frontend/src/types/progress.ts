export type ProgressConfig = Record<string, string[]>;

export interface ProgressSubmit {
  student_id: string;
  checked_items: Record<string, string[]>;
  custom_items: Record<string, string[]>;
}
