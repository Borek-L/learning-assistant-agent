import client from './client';
import type { Student, StudentCreate } from '../types/student';

export const studentsApi = {
  create: (data: StudentCreate) =>
    client.post<Student>('/students', data).then(r => r.data),

  list: () =>
    client.get<Student[]>('/students').then(r => r.data),

  get: (id: string) =>
    client.get<Student>(`/students/${id}`).then(r => r.data),

  update: (id: string, data: StudentCreate) =>
    client.put<Student>(`/students/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    client.delete(`/students/${id}`),
};
