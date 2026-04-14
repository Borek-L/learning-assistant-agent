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
                {/* Subject header */}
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

                {/* Items list */}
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

                    {/* Custom input */}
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

      {/* Generate button */}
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
