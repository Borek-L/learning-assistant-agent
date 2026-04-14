import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, CheckSquare, Square, Loader2, Sparkles, Plus } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';
import { useProgressStore } from '../stores/progressStore';
import { useChatStore } from '../stores/chatStore';
import { useReportStore } from '../stores/reportStore';

export default function ProgressPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { config, checkedItems, customItems, isLoading, fetchConfig, toggleItem, setCustomItems } = useProgressStore();
  const currentSessionId = useChatStore(s => s.currentSessionId);
  const { generateReport, isGenerating } = useReportStore();

  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [animatedItems, setAnimatedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (currentStudent) {
      fetchConfig(currentStudent.subject_group);
    }
  }, [currentStudent?.subject_group]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleExpand = (subject: string) => {
    setExpandedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  const handleToggleItem = (subject: string, item: string) => {
    const key = `${subject}-${item}`;
    const isCurrentlyChecked = (checkedItems[subject] || []).includes(item);

    // Trigger animation
    if (!isCurrentlyChecked) {
      setAnimatedItems(prev => new Set(prev).add(key));
      setTimeout(() => {
        setAnimatedItems(prev => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }, 400);
    }

    toggleItem(subject, item);
  };

  const handleCustomChange = (subject: string, value: string) => {
    setCustomInputs(prev => ({ ...prev, [subject]: value }));
    const items = value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    setCustomItems(subject, items);
  };

  const handleGenerateReport = async () => {
    if (!currentStudent || !currentSessionId) return;

    // Merge custom items into checked
    const mergedChecked = { ...checkedItems };
    for (const [subject, items] of Object.entries(customItems)) {
      if (items.length > 0) {
        mergedChecked[subject] = [...(mergedChecked[subject] || []), ...items];
      }
    }

    await generateReport({
      student_id: currentStudent.id,
      session_id: currentSessionId,
      checked_items: mergedChecked,
      custom_items: customItems,
    });
    navigate('/report');
  };

  const totalChecked = useMemo(() => {
    return Object.values(checkedItems).reduce((sum, arr) => sum + arr.length, 0)
      + Object.values(customItems).reduce((sum, arr) => sum + arr.length, 0);
  }, [checkedItems, customItems]);

  const totalItems = useMemo(() => {
    return Object.values(config).reduce((sum, arr) => sum + arr.length, 0);
  }, [config]);

  // Calculate progress for ring
  const progressPercent = totalItems > 0 ? (totalChecked / totalItems) * 100 : 0;
  const circumference = 2 * Math.PI * 40; // radius = 40
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Subject icons (emojis for visual variety)
  const subjectIcons: Record<string, string> = {
    '数学': '📐',
    '语文': '📚',
    '英语': '🌍',
    '物理': '⚡',
    '化学': '🧪',
    '生物': '🧬',
    '历史': '📜',
    '地理': '🌍',
    '政治': '⚖️',
  };

  if (!currentStudent) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center animate-fade-in-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 flex items-center justify-center">
            <Sparkles size={28} className="text-blue-500" />
          </div>
          <p className="text-gray-500 mb-4">请先创建学习档案</p>
          <button
            onClick={() => navigate('/onboarding')}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
          >
            前往建档
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Header with Ring Progress */}
      <div className="flex items-start justify-between mb-8">
        <div className="animate-fade-in-up">
          <h1 className="text-2xl font-bold text-gray-900">学习进度打卡</h1>
          <p className="text-gray-500 mt-1">勾选本周已完成的知识点，生成学习报告</p>
        </div>

        {/* Ring Progress */}
        <div className="relative animate-fade-in" style={{ animationDelay: '100ms' }}>
          <svg className="w-24 h-24 ring-progress" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
            </defs>
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#E5E7EB"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="ring-progress-fill"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-gray-800">{totalChecked}</span>
            <span className="text-xs text-gray-400">/ {totalItems}</span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={28} className="animate-spin text-blue-500" />
            <p className="text-sm text-gray-500">加载知识点配置...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(config).map(([subject, items], subjectIdx) => {
            const isExpanded = expandedSubjects.has(subject);
            const checkedCount = (checkedItems[subject] || []).length + (customItems[subject] || []).length;
            const subjectIcon = subjectIcons[subject] || '📖';

            return (
              <div
                key={subject}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 animate-fade-in-up"
                style={{ animationDelay: `${subjectIdx * 50}ms` }}
              >
                {/* Subject header */}
                <button
                  onClick={() => toggleExpand(subject)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50/80 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{subjectIcon}</span>
                    {isExpanded ? (
                      <ChevronDown size={18} className="text-gray-400 transition-transform duration-200" />
                    ) : (
                      <ChevronRight size={18} className="text-gray-400 transition-transform duration-200" />
                    )}
                    <span className="font-medium text-gray-800">{subject}</span>
                    {checkedCount > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-medium shadow-sm">
                        {checkedCount} 项完成
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{items.length} 个知识点</span>
                </button>

                {/* Collapsible content with grid animation */}
                <div className={`collapsible-content ${isExpanded ? 'expanded' : ''}`}>
                  <div className="collapsible-inner">
                    <div className="px-5 pb-4 border-t border-gray-100">
                      {/* Progress bar for this subject */}
                      {checkedCount > 0 && (
                        <div className="mb-3 pt-3">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>完成进度</span>
                            <span>{checkedCount}/{items.length}</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500 ease-out-expo"
                              style={{ width: `${(checkedCount / items.length) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        {items.map(item => {
                          const isChecked = (checkedItems[subject] || []).includes(item);
                          const animKey = `${subject}-${item}`;
                          const isAnimating = animatedItems.has(animKey);

                          return (
                            <button
                              key={item}
                              onClick={() => handleToggleItem(subject, item)}
                              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-gray-50 text-left transition-colors duration-150 group"
                            >
                              <div className={`shrink-0 transition-all duration-200 ${isAnimating ? 'check-animated' : ''}`}>
                                {isChecked ? (
                                  <CheckSquare size={20} className="text-blue-600" />
                                ) : (
                                  <Square size={20} className="text-gray-300 group-hover:text-gray-400" />
                                )}
                              </div>
                              <span className={`text-sm transition-all duration-200 ${isChecked ? 'text-gray-800' : 'text-gray-600'} ${isChecked ? 'strikethrough-animated' : ''}`}>
                                {item}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom input */}
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <Plus size={14} className="text-gray-400" />
                          <input
                            type="text"
                            value={customInputs[subject] || ''}
                            onChange={e => handleCustomChange(subject, e.target.value)}
                            placeholder="添加其他知识点（用逗号分隔）"
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 transition-all duration-200"
                          />
                        </div>
                        {customItems[subject] && customItems[subject].length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {customItems[subject].map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-600 text-xs border border-green-200"
                              >
                                <CheckSquare size={12} />
                                {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate button */}
      <div className="mt-8 flex items-center justify-between animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center gap-3">
          <p className="text-sm text-gray-500">
            已勾选 <span className="font-semibold text-gray-800">{totalChecked}</span> 项
          </p>
          {progressPercent > 0 && (
            <div className="h-2 w-32 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-700 ease-out-expo"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          )}
        </div>
        <button
          onClick={handleGenerateReport}
          disabled={totalChecked === 0 || isGenerating || !currentSessionId}
          className={`px-6 py-3 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-200 ${
            totalChecked > 0 && !isGenerating && currentSessionId
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 btn-press'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              生成学习报告
            </>
          )}
        </button>
      </div>

      {!currentSessionId && (
        <p className="mt-3 text-xs text-amber-600 text-right animate-fade-in">
          请先在"AI 对话"页面生成学习方案，然后再打卡
        </p>
      )}
    </div>
  );
}
/*
旧版本
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, CheckSquare, Square, Loader2 } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';
import { useProgressStore } from '../stores/progressStore';
import { useChatStore } from '../stores/chatStore';
import { useReportStore } from '../stores/reportStore';

export default function ProgressPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { config, checkedItems, customItems, isLoading, fetchConfig, toggleItem, setCustomItems } = useProgressStore();
  const currentSessionId = useChatStore(s => s.currentSessionId);
  const { generateReport, isGenerating } = useReportStore();

  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (currentStudent) {
      fetchConfig(currentStudent.subject_group);
    }
  }, [currentStudent?.subject_group]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleExpand = (subject: string) => {
    setExpandedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  const handleCustomChange = (subject: string, value: string) => {
    setCustomInputs(prev => ({ ...prev, [subject]: value }));
    const items = value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    setCustomItems(subject, items);
  };

  const handleGenerateReport = async () => {
    if (!currentStudent || !currentSessionId) return;

    // Merge custom items into checked
    const mergedChecked = { ...checkedItems };
    for (const [subject, items] of Object.entries(customItems)) {
      if (items.length > 0) {
        mergedChecked[subject] = [...(mergedChecked[subject] || []), ...items];
      }
    }

    await generateReport({
      student_id: currentStudent.id,
      session_id: currentSessionId,
      checked_items: mergedChecked,
      custom_items: customItems,
    });
    navigate('/report');
  };

  const totalChecked = Object.values(checkedItems).reduce((sum, arr) => sum + arr.length, 0)
    + Object.values(customItems).reduce((sum, arr) => sum + arr.length, 0);

  if (!currentStudent) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-gray-500 mb-4">请先创建学习档案</p>
          <button
            onClick={() => navigate('/onboarding')}
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            前往建档
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">学习进度打卡</h1>
        <p className="text-gray-500 mt-1">勾选本周已完成的知识点，生成学习报告</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-blue-500" size={24} />
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(config).map(([subject, items]) => {
            const isExpanded = expandedSubjects.has(subject);
            const checkedCount = (checkedItems[subject] || []).length + (customItems[subject] || []).length;

            return (
              <div key={subject} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/!* Subject header *!/}
                <button
                  onClick={() => toggleExpand(subject)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown size={18} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={18} className="text-gray-400" />
                    )}
                    <span className="font-medium text-gray-800">{subject}</span>
                    {checkedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                        {checkedCount} 项已完成
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{items.length} 个知识点</span>
                </button>

                {/!* Items list *!/}
                {isExpanded && (
                  <div className="px-5 pb-4 border-t border-gray-100">
                    <div className="space-y-1 pt-3">
                      {items.map(item => {
                        const isChecked = (checkedItems[subject] || []).includes(item);
                        return (
                          <button
                            key={item}
                            onClick={() => toggleItem(subject, item)}
                            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-gray-50 text-left transition-colors"
                          >
                            {isChecked ? (
                              <CheckSquare size={18} className="text-blue-600 shrink-0" />
                            ) : (
                              <Square size={18} className="text-gray-300 shrink-0" />
                            )}
                            <span className={`text-sm ${isChecked ? 'text-gray-800' : 'text-gray-600'}`}>
                              {item}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/!* Custom input *!/}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <input
                        type="text"
                        value={customInputs[subject] || ''}
                        onChange={e => handleCustomChange(subject, e.target.value)}
                        placeholder="添加其他知识点（用逗号分隔）"
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/!* Generate button *!/}
      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          已勾选 <span className="font-semibold text-gray-800">{totalChecked}</span> 项
        </p>
        <button
          onClick={handleGenerateReport}
          disabled={totalChecked === 0 || isGenerating || !currentSessionId}
          className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              生成中...
            </>
          ) : (
            '生成学习报告'
          )}
        </button>
      </div>

      {!currentSessionId && (
        <p className="mt-3 text-xs text-amber-600 text-right">
          请先在"AI 对话"页面生成学习方案，然后再打卡
        </p>
      )}
    </div>
  );
}
*/
