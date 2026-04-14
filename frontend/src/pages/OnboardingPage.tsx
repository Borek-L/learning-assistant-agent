import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';

const GRADES = ['高一', '高二', '高三'];
const SUBJECT_GROUPS = ['物化生', '物化地', '物化政', '历地政', '历生政', '其他'];
const ALL_SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
const LEVELS = ['下游', '中下游', '中等', '中上游', '上游'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { createStudent, isLoading } = useStudentStore();

  const [grade, setGrade] = useState('高二');
  const [subjectGroup, setSubjectGroup] = useState('物化生');
  const [weakSubjects, setWeakSubjects] = useState<string[]>([]);
  const [currentLevel, setCurrentLevel] = useState('中等');
  const [goal, setGoal] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    await createStudent({
      grade,
      subject_group: subjectGroup,
      weak_subjects: weakSubjects.length > 0 ? weakSubjects.join(', ') : '无明显薄弱',
      current_level: currentLevel,
      goal: goal.trim(),
    });
    navigate('/chat');
  };

  const toggleWeakSubject = (s: string) => {
    setWeakSubjects(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 mb-4">
          <UserPlus size={28} className="text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">创建学习档案</h1>
        <p className="text-gray-500 mt-2">填写你的基本信息，AI 将为你量身定制学习方案</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Grade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">年级</label>
          <div className="flex gap-3">
            {GRADES.map(g => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                  grade === g
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Group */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">选科组合</label>
          <div className="grid grid-cols-3 gap-2">
            {SUBJECT_GROUPS.map(sg => (
              <button
                key={sg}
                type="button"
                onClick={() => setSubjectGroup(sg)}
                className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                  subjectGroup === sg
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {sg}
              </button>
            ))}
          </div>
        </div>

        {/* Weak Subjects */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">薄弱科目（可多选）</label>
          <div className="flex flex-wrap gap-2">
            {ALL_SUBJECTS.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => toggleWeakSubject(s)}
                className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                  weakSubjects.includes(s)
                    ? 'bg-orange-50 text-orange-600 border-orange-300'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Current Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">当前水平</label>
          <div className="flex gap-2">
            {LEVELS.map(l => (
              <button
                key={l}
                type="button"
                onClick={() => setCurrentLevel(l)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                  currentLevel === l
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Goal */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">学习目标</label>
          <textarea
            value={goal}
            onChange={e => setGoal(e.target.value)}
            placeholder="例如：总分提高50分，数学突破130，考上985大学..."
            rows={3}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading || !goal.trim()}
          className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '创建中...' : '保存并生成学习方案'}
        </button>
      </form>
    </div>
  );
}
