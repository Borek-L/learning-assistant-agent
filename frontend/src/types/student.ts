export interface Student {
  id: string;
  grade: string;
  subject_group: string;
  weak_subjects: string;
  current_level: string;
  goal: string;
  created_at: string;
}

export interface StudentCreate {
  grade: string;
  subject_group: string;
  weak_subjects: string;
  current_level: string;
  goal: string;
}
