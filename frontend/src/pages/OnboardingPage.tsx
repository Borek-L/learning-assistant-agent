import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Check, Sparkles, ArrowRight } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';

const GRADES = ['高一', '高二', '高三'];
const SUBJECT_GROUPS = ['物化生', '物化地', '物化政', '历地政', '历生政', '其他'];
const ALL_SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
const LEVELS = ['下游', '中下游', '中等', '中上游', '上游'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { createStudent, isLoading } = useStudentStore();

  const [step, setStep] = useState(1);
  const [grade, setGrade] = useState('高二');
  const [subjectGroup, setSubjectGroup] = useState('物化生');
  const [weakSubjects, setWeakSubjects] = useState<string[]>([]);
  const [currentLevel, setCurrentLevel] = useState('中等');
  const [goal, setGoal] = useState('');
  const [shake, setShake] = useState(false);
  const [goalValid, setGoalValid] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Real-time goal validation feedback
  useEffect(() => {
    setGoalValid(goal.trim().length >= 5);
  }, [goal]);

  const toggleWeakSubject = (s: string) => {
    setWeakSubjects(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setSubmitted(true);
    await createStudent({
      grade,
      subject_group: subjectGroup,
      weak_subjects: weakSubjects.length > 0 ? weakSubjects.join(', ') : '无明显薄弱',
      current_level: currentLevel,
      goal: goal.trim(),
    });
    navigate('/chat');
  };

  const canProceedStep2 = grade && subjectGroup;
  const canSubmit = goalValid;

  // Progress percentage for visual progress bar
  const progressPercent = step === 1 ? 33 : 100;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-gradient-to-b from-blue-50/50 to-white">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 mb-5 shadow-lg shadow-blue-500/25">
            <UserPlus size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">创建学习档案</h1>
          <p className="text-gray-500 mt-2">填写你的基本信息，AI 将为你量身定制学习方案</p>
        </div>

        {/* Progress bar */}
        <div className="mb-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium transition-colors ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              基本信息
            </span>
            <span className={`text-sm font-medium transition-colors ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              学习目标
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500 ease-out-expo"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Grade */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">年级</label>
                <div className="flex gap-3">
                  {GRADES.map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${
                        grade === g
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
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
                      className={`relative py-3 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${
                        subjectGroup === sg
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                      }`}
                    >
                      {sg}
                      {subjectGroup === sg && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                          <Check size={12} className="text-blue-600" />
                        </span>
                      )}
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
                      className={`px-4 py-2 rounded-full text-sm border-2 transition-all duration-200 ${
                        weakSubjects.includes(s)
                          ? 'bg-orange-50 text-orange-600 border-orange-300 ring-2 ring-orange-200'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {weakSubjects.includes(s) && <Check size={12} className="inline mr-1" />}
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
                      className={`flex-1 py-3 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${
                        currentLevel === l
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Next button */}
              <button
                type="button"
                onClick={() => canProceedStep2 && setStep(2)}
                disabled={!canProceedStep2}
                className={`w-full py-3.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
                  canProceedStep2
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                下一步
                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Step 2: Goal */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  学习目标
                  <span className={`ml-2 text-xs ${goalValid ? 'text-green-600' : 'text-gray-400'}`}>
                    {goal.length > 0 && (goalValid ? '✓ 符合要求' : '至少5个字')}
                  </span>
                </label>
                <textarea
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  placeholder="例如：总分提高50分，数学突破130，考上985大学..."
                  rows={4}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 text-sm resize-none transition-all duration-200 focus:outline-none ${
                    goal.length > 0
                      ? goalValid
                        ? 'border-green-300 bg-green-50/50 focus:ring-2 focus:ring-green-200 focus:border-green-400'
                        : 'border-amber-200 bg-amber-50/50 focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
                      : 'border-gray-200 bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400'
                  }`}
                />
              </div>

              {/* Summary */}
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">档案预览</span>
                </div>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>年级：{grade} | 选科：{subjectGroup}</p>
                  {weakSubjects.length > 0 && <p>薄弱科目：{weakSubjects.join('、')}</p>}
                  <p>当前水平：{currentLevel}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl font-medium text-sm bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                >
                  返回
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !canSubmit}
                  className={`flex-[2] py-3.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
                    canSubmit && !isLoading
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 btn-press'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  } ${shake ? 'animate-shake' : ''}`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      创建中...
                    </>
                  ) : submitted ? (
                    <>
                      <Sparkles size={18} />
                      开启学习之旅
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      保存并生成学习方案
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Decorative elements */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl -z-10" />
      </div>
    </div>
  );
}
/*
旧版本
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
      {/!* Header *!/}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 mb-4">
          <UserPlus size={28} className="text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">创建学习档案</h1>
        <p className="text-gray-500 mt-2">填写你的基本信息，AI 将为你量身定制学习方案</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/!* Grade *!/}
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

        {/!* Subject Group *!/}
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

        {/!* Weak Subjects *!/}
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

        {/!* Current Level *!/}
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

        {/!* Goal *!/}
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

        {/!* Submit *!/}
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
*/
