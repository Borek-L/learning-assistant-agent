import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Student, StudentCreate } from '../types/student';
import { studentsApi } from '../api/students';

interface StudentStore {
  currentStudent: Student | null;
  students: Student[];
  isLoading: boolean;
  setCurrentStudent: (student: Student | null) => void;
  fetchStudents: () => Promise<void>;
  createStudent: (data: StudentCreate) => Promise<Student>;
  updateStudent: (id: string, data: StudentCreate) => Promise<void>;
}

export const useStudentStore = create<StudentStore>()(
  persist(
    (set, get) => ({
      currentStudent: null,
      students: [],
      isLoading: false,

      setCurrentStudent: (student) => set({ currentStudent: student }),

      fetchStudents: async () => {
        set({ isLoading: true });
        try {
          const students = await studentsApi.list();
          set({ students });
          // Auto-select first if no current
          if (!get().currentStudent && students.length > 0) {
            set({ currentStudent: students[0] });
          }
        } finally {
          set({ isLoading: false });
        }
      },

      createStudent: async (data) => {
        set({ isLoading: true });
        try {
          const student = await studentsApi.create(data);
          set(s => ({
            students: [...s.students, student],
            currentStudent: student,
          }));
          return student;
        } finally {
          set({ isLoading: false });
        }
      },

      updateStudent: async (id, data) => {
        const updated = await studentsApi.update(id, data);
        set(s => ({
          students: s.students.map(st => st.id === id ? updated : st),
          currentStudent: s.currentStudent?.id === id ? updated : s.currentStudent,
        }));
      },
    }),
    {
      name: 'student-store',
      partialize: (state) => ({ currentStudent: state.currentStudent }),
    }
  )
);
