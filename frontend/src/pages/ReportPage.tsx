import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Clock, FileText, Loader2 } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';
import { useReportStore } from '../stores/reportStore';

export default function ReportPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { currentReport, reportHistory, isGenerating, fetchHistory, selectReport } = useReportStore();

  useEffect(() => {
    if (currentStudent) {
      fetchHistory(currentStudent.id);
    }
  }, [currentStudent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <Loader2 size={32} className="animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600">正在分析学习数据...</p>
      </div>
    );
  }

  if (!currentReport) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">学习报告</h1>

        {reportHistory.length > 0 ? (
          <>
            <p className="text-gray-500 mb-6">选择一份历史报告查看，或前往进度打卡生成新报告</p>
            <div className="space-y-3">
              {reportHistory.map(report => (
                <button
                  key={report.id}
                  onClick={() => selectReport(report)}
                  className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 transition-colors text-left"
                >
                  <div className="p-2 rounded-lg bg-blue-50">
                    <FileText size={20} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      学习报告 · {report.timestamp}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      完成率 {((report.report_data?.overall_completion || 0) * 100).toFixed(0)}% · 趋势 {report.report_data?.trend || '稳定'}
                    </p>
                  </div>
                  <Clock size={14} className="text-gray-400 shrink-0" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">还没有学习报告</p>
            <button
              onClick={() => navigate('/progress')}
              className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              前往进度打卡
            </button>
          </div>
        )}
      </div>
    );
  }

  // Report view
  const { report_data, report_text } = currentReport;
  const subjects = report_data?.subjects || [];
  const barData = subjects.map(s => ({
    name: s.name,
    '完成度': Math.round((s.completion_rate || 0) * 100),
  }));
  const radarData = subjects.map(s => ({
    subject: s.name,
    '掌握程度': Math.round((s.mastery_level || 0) * 100),
  }));
  const overallCompletion = report_data?.overall_completion || 0;
  const trend = report_data?.trend || '稳定';

  const TrendIcon = trend === '上升' ? TrendingUp : trend === '下降' ? TrendingDown : Minus;
  const trendColor = trend === '上升' ? 'text-green-600' : trend === '下降' ? 'text-red-500' : 'text-gray-500';

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">学习报告</h1>
          <p className="text-sm text-gray-500 mt-1">{currentReport.timestamp}</p>
        </div>
        {reportHistory.length > 1 && (
          <select
            onChange={e => {
              const r = reportHistory.find(r => r.id === e.target.value);
              if (r) selectReport(r);
            }}
            value={currentReport.id}
            className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {reportHistory.map(r => (
              <option key={r.id} value={r.id}>
                {r.timestamp}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* AI Comment */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">AI 学习分析师点评</h3>
        <p className="text-sm text-blue-700 leading-relaxed">{report_text}</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">整体完成率</p>
          <p className="text-2xl font-bold text-gray-900">{(overallCompletion * 100).toFixed(1)}%</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">趋势</p>
          <div className="flex items-center gap-2">
            <TrendIcon size={20} className={trendColor} />
            <p className={`text-2xl font-bold ${trendColor}`}>{trend}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">进步指数</p>
          <p className="text-2xl font-bold text-gray-900">
            {trend === '上升' ? '良好' : trend === '下降' ? '需关注' : '平稳'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">各学科计划完成度</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                formatter={(value) => [`${value}%`, '完成度']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '12px' }}
              />
              <Bar dataKey="完成度" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">知识点掌握雷达图</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar
                name="掌握程度"
                dataKey="掌握程度"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.2}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, '掌握程度']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '12px' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
