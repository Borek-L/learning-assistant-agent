import client from './client';
import type { ProgressConfig } from '../types/progress';

export const progressApi = {
  getConfig: (subjectGroup?: string) =>
    client.get<ProgressConfig>('/progress/config', {
      params: subjectGroup ? { subject_group: subjectGroup } : {},
    }).then(r => r.data),
};
