import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Clock, FileText, Loader2, Sparkles, ChevronDown } from 'lucide-react';
import { useStudentStore } from '../stores/studentStore';
import { useReportStore } from '../stores/reportStore';

// Hook for animated counting
function useCountUp(end: number, duration: number = 1500, decimals: number = 0) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const increment = end / (duration / 16);
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(start);
            }
          }, 16);
          return () => clearInterval(timer);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [end, duration, hasAnimated]);

  return { count, ref, formatted: count.toFixed(decimals) };
}

export default function ReportPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { currentReport, reportHistory, isGenerating, fetchHistory, selectReport } = useReportStore();

  // For chart animation tracking
  const [chartsVisible, setChartsVisible] = useState(false);
  const chartsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentStudent) {
      fetchHistory(currentStudent.id);
    }
  }, [currentStudent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Chart intersection observer
  useEffect(() => {
    if (!currentReport) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setChartsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (chartsRef.current) {
      observer.observe(chartsRef.current);
    }

    return () => observer.disconnect();
  }, [currentReport]);

  if (!currentStudent) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center animate-fade-in-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 flex items-center justify-center">
            <FileText size={28} className="text-blue-500" />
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

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-full border-4 border-blue-100 animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles size={32} className="text-blue-500 animate-pulse" />
          </div>
        </div>
        <p className="text-gray-600 font-medium animate-fade-in">正在分析学习数据...</p>
        <p className="text-sm text-gray-400 mt-1 animate-fade-in" style={{ animationDelay: '200ms' }}>
          AI 正在生成个性化报告
        </p>
      </div>
    );
  }

  if (!currentReport) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="animate-fade-in-up">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">学习报告</h1>
        </div>

        {reportHistory.length > 0 ? (
          <>
            <p className="text-gray-500 mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              选择一份历史报告查看，或前往进度打卡生成新报告
            </p>
            <div className="space-y-3">
              {reportHistory.map((report, idx) => (
                <button
                  key={report.id}
                  onClick={() => selectReport(report)}
                  className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left animate-fade-in-up card-hover"
                  style={{ animationDelay: `${(idx + 1) * 100}ms` }}
                >
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
                    <FileText size={20} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      学习报告 · {report.timestamp}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      完成率 {((report.report_data?.overall_completion || 0) * 100).toFixed(0)}% · 趋势 {report.report_data?.trend || '稳定'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gray-100 flex items-center justify-center">
              <FileText size={36} className="text-gray-300" />
            </div>
            <p className="text-gray-500 mb-4">还没有学习报告</p>
            <button
              onClick={() => navigate('/progress')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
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
  const trendBg = trend === '上升' ? 'bg-green-50' : trend === '下降' ? 'bg-red-50' : 'bg-gray-50';

  // Animated count for completion
  const completionValue = overallCompletion * 100;
  const { ref: completionRef, formatted: completionDisplay } = useCountUp(completionValue, 1200, 1);

  // AI comment preview (first sentence typewriter, rest fade in)
  const aiCommentPreview = report_text.split('。')[0] + '。';

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">学习报告</h1>
          <p className="text-sm text-gray-500 mt-1">{currentReport.timestamp}</p>
        </div>
        {reportHistory.length > 1 && (
          <div className="relative">
            <select
              onChange={e => {
                const r = reportHistory.find(r => r.id === e.target.value);
                if (r) selectReport(r);
              }}
              value={currentReport.id}
              className="appearance-none px-4 py-2 pr-10 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 cursor-pointer hover:border-gray-300 transition-colors"
            >
              {reportHistory.map(r => (
                <option key={r.id} value={r.id}>
                  {r.timestamp}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        )}
      </div>

      {/* AI Comment - partial typewriter */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 mb-6 animate-fade-in-up shadow-sm" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-blue-600" />
          <h3 className="text-sm font-semibold text-blue-800">AI 学习分析师点评</h3>
        </div>
        <div className="text-sm text-blue-700 leading-relaxed">
          <p className="inline">{aiCommentPreview}</p>
          <p className="inline text-blue-600 animate-blink">|</p>
          <p className="mt-2 text-blue-600/80 animate-fade-in" style={{ animationDelay: '1000ms' }}>
            {report_text.split('。').slice(1).join('。').substring(0, 100)}
            {(report_text.split('。').slice(1).join('。').length > 100) && '...'}
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Completion Rate Card */}
        <div
          ref={completionRef}
          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-shadow duration-300 animate-fade-in-up card-hover"
          style={{ animationDelay: '150ms' }}
        >
          <p className="text-xs text-gray-500 mb-1">整体完成率</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            {completionDisplay}%
          </p>
          <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
              style={{ width: `${completionValue}%`, transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </div>
        </div>

        {/* Trend Card */}
        <div
          className={`${trendBg} rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-shadow duration-300 animate-fade-in-up card-hover`}
          style={{ animationDelay: '200ms' }}
        >
          <p className="text-xs text-gray-500 mb-1">学习趋势</p>
          <div className="flex items-center gap-2">
            <TrendIcon size={24} className={trendColor} />
            <p className={`text-2xl font-bold ${trendColor}`}>{trend}</p>
          </div>
          {trend === '上升' && (
            <p className="text-xs text-green-600 mt-1">继续保持！</p>
          )}
        </div>

        {/* Progress Index Card */}
        <div
          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-shadow duration-300 animate-fade-in-up card-hover"
          style={{ animationDelay: '250ms' }}
        >
          <p className="text-xs text-gray-500 mb-1">进步指数</p>
          <p className="text-3xl font-bold text-gray-900">
            {trend === '上升' ? '优秀' : trend === '下降' ? '需努力' : '良好'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {subjects.length} 科目分析
          </p>
        </div>
      </div>

      {/* Charts */}
      <div ref={chartsRef} className="grid grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div
          className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-all duration-300 animate-fade-in-up ${chartsVisible ? 'opacity-100' : 'opacity-0 translate-y-4'}`}
          style={{ animationDelay: '300ms', transition: chartsVisible ? 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)' : 'none' }}
        >
          <h3 className="text-sm font-semibold text-gray-800 mb-4">各学科计划完成度</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={{ stroke: '#E5E7EB' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#6B7280' }}
                domain={[0, 100]}
                axisLine={{ stroke: '#E5E7EB' }}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, '完成度']}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E5E7EB',
                  fontSize: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar
                dataKey="完成度"
                fill="url(#barGradient)"
                radius={[6, 6, 0, 0]}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart */}
        <div
          className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-all duration-300 animate-fade-in-up ${chartsVisible ? 'opacity-100' : 'opacity-0 translate-y-4'}`}
          style={{ animationDelay: '400ms', transition: chartsVisible ? 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)' : 'none' }}
        >
          <h3 className="text-sm font-semibold text-gray-800 mb-4">知识点掌握雷达图</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <defs>
                <linearGradient id="radarGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.4" />
                </linearGradient>
              </defs>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6B7280' }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
              <Radar
                name="掌握程度"
                dataKey="掌握程度"
                stroke="#2563EB"
                fill="url(#radarGradient)"
                strokeWidth={2}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, '掌握程度']}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E5E7EB',
                  fontSize: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject Details */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-5 shadow-sm animate-fade-in-up" style={{ animationDelay: '500ms' }}>
        <h3 className="text-sm font-semibold text-gray-800 mb-4">各科详细数据</h3>
        <div className="grid grid-cols-3 gap-3">
          {subjects.map((subject, idx) => (
            <div
              key={subject.name}
              className="p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-blue-50/50 hover:border-blue-100 transition-colors duration-200"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-800 text-sm">{subject.name}</span>
                <span className="text-xs text-gray-400">{subject.completion_rate ? `${Math.round(subject.completion_rate * 100)}%` : '-'}</span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                  style={{ width: `${(subject.completion_rate || 0) * 100}%`, transition: 'width 1s ease-out' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
/*
旧版本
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
      {/!* Header *!/}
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

      {/!* AI Comment *!/}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">AI 学习分析师点评</h3>
        <p className="text-sm text-blue-700 leading-relaxed">{report_text}</p>
      </div>

      {/!* Metric Cards *!/}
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

      {/!* Charts *!/}
      <div className="grid grid-cols-2 gap-6">
        {/!* Bar Chart *!/}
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

        {/!* Radar Chart *!/}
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
*/
