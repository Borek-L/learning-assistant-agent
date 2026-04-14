const SUBJECT_MAP: Record<string, string> = {
  '物': '物理', '化': '化学', '生': '生物',
  '历': '历史', '地': '地理', '政': '政治',
};

export function getFilteredSubjects(subjectGroup: string, allSubjects: string[]): string[] {
  const selected = new Set<string>();
  if (subjectGroup && subjectGroup !== '其他') {
    for (const char of subjectGroup) {
      if (SUBJECT_MAP[char]) selected.add(SUBJECT_MAP[char]);
    }
  }
  if (selected.size === 0) return allSubjects;
  selected.add('语文');
  selected.add('数学');
  selected.add('英语');
  return allSubjects.filter(s => selected.has(s));
}
