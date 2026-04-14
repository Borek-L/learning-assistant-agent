import { NavLink, useLocation } from 'react-router-dom';
import { MessageSquare, ClipboardCheck, BarChart3, UserPlus, ChevronLeft, ChevronRight, History, Sparkles, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { useStudentStore } from '../../stores/studentStore';
import { useChatStore } from '../../stores/chatStore';
import type { SessionInfo } from '../../types/chat';

const navItems = [
  { to: '/chat', icon: MessageSquare, label: 'AI 对话', color: 'blue' },
  { to: '/progress', icon: ClipboardCheck, label: '进度打卡', color: 'green' },
  { to: '/report', icon: BarChart3, label: '学习报告', color: 'purple' },
  { to: '/onboarding', icon: UserPlus, label: '学生建档', color: 'orange' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showSessions, setShowSessions] = useState(false);
  const location = useLocation();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { sessions, loadHistory } = useChatStore();

  const handleSessionClick = (session: SessionInfo) => {
    loadHistory(session.session_id);
  };

  return (
    <aside
      className={`h-screen bg-white border-r border-gray-100 flex flex-col transition-all duration-300 ease-out ${
        collapsed ? 'w-18' : 'w-64'
      }`}
    >
      {/* Logo area */}
      <div className="h-16 flex items-center px-4 border-b border-gray-100 relative">
        {/* Logo icon */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
          <GraduationCap size={20} className="text-white" />
        </div>

        {!collapsed && (
          <div className="ml-3 overflow-hidden">
            <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent whitespace-nowrap">
              学习助手
            </span>
          </div>
        )}

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`ml-auto p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all duration-200 ${
            collapsed ? 'tooltip' : ''
          }`}
          data-tooltip={collapsed ? '展开侧边栏' : ''}
        >
          <ChevronRight
            size={18}
            className={`transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`}
          />
        </button>
      </div>

      {/* Student info card */}
      {currentStudent && !collapsed && (
        <div className="mx-3 mt-4 p-3.5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-blue-500" />
            <span className="text-xs font-medium text-blue-600">当前学生</span>
          </div>
          <p className="text-sm font-medium text-gray-800">
            {currentStudent.grade} · {currentStudent.subject_group}
          </p>
          <p className="text-xs text-gray-500 mt-1 truncate">
            目标：{currentStudent.goal}
          </p>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label, color }) => {
            const colors = {
              blue: 'hover:bg-blue-50 hover:text-blue-600 active-bg-blue-100',
              green: 'hover:bg-green-50 hover:text-green-600',
              purple: 'hover:bg-purple-50 hover:text-purple-600',
              orange: 'hover:bg-orange-50 hover:text-orange-600',
            };

            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/20'
                      : `text-gray-600 ${colors[color as keyof typeof colors]}`
                  } ${collapsed ? 'justify-center' : ''}`
                }
              >
                {/* Active indicator bar */}
                {({ isActive }) => isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full shadow-md" />
                )}

                <Icon size={20} className="shrink-0" />

                {!collapsed && <span className="font-medium">{label}</span>}

                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <span className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                    {label}
                    <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800" />
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Session history */}
        {!collapsed && sessions.length > 0 && location.pathname.startsWith('/chat') && (
          <div className="mt-4 mx-2">
            <button
              onClick={() => setShowSessions(!showSessions)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-gray-600 w-full rounded-lg hover:bg-gray-50 transition-colors"
            >
              <History size={14} />
              <span className="flex-1 text-left">历史会话 ({sessions.length})</span>
              <ChevronRight
                size={14}
                className={`transition-transform duration-200 ${showSessions ? 'rotate-90' : ''}`}
              />
            </button>

            <div className={`overflow-hidden transition-all duration-200 ${showSessions ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="space-y-0.5 mt-1 px-2">
                {sessions.map(s => (
                  <button
                    key={s.session_id}
                    onClick={() => handleSessionClick(s)}
                    className="w-full text-left px-3 py-2 text-xs text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors truncate"
                  >
                    <span className="block truncate">{s.title}</span>
                    <span className="text-gray-400">{s.created_at}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className={`border-t border-gray-100 p-4 transition-all duration-300 ${collapsed ? 'px-2' : ''}`}>
        {!collapsed ? (
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 text-xs text-blue-600">
              <Sparkles size={12} />
              <span>Powered by GLM-4.7</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}

/*
旧版本
import { NavLink, useLocation } from 'react-router-dom';
import { MessageSquare, ClipboardCheck, BarChart3, UserPlus, ChevronLeft, ChevronRight, History } from 'lucide-react';
import { useState } from 'react';
import { useStudentStore } from '../../stores/studentStore';
import { useChatStore } from '../../stores/chatStore';
import type { SessionInfo } from '../../types/chat';

const navItems = [
  { to: '/chat', icon: MessageSquare, label: 'AI 对话' },
  { to: '/progress', icon: ClipboardCheck, label: '进度打卡' },
  { to: '/report', icon: BarChart3, label: '学习报告' },
  { to: '/onboarding', icon: UserPlus, label: '学生建档' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showSessions, setShowSessions] = useState(false);
  const location = useLocation();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const { sessions, loadHistory } = useChatStore();

  const handleSessionClick = (session: SessionInfo) => {
    loadHistory(session.session_id);
  };

  return (
    <aside
      className={`h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-200 ${collapsed ? 'w-16' : 'w-60'}`}
    >
      {/!* Logo area *!/}
      <div className="h-14 flex items-center px-4 border-b border-gray-100">
        {!collapsed && (
          <span className="text-lg font-semibold text-gray-800 truncate">
            学习助手
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1 rounded hover:bg-gray-100 text-gray-400"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/!* Student info card *!/}
      {currentStudent && !collapsed && (
        <div className="mx-3 mt-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm font-medium text-gray-800 truncate">
            {currentStudent.grade} · {currentStudent.subject_group}
          </p>
          <p className="text-xs text-gray-500 mt-1 truncate">
            {currentStudent.goal}
          </p>
        </div>
      )}

      {/!* Nav *!/}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Icon size={20} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}

        {/!* Session history *!/}
        {!collapsed && sessions.length > 0 && location.pathname.startsWith('/chat') && (
          <div className="mt-3 mx-2">
            <button
              onClick={() => setShowSessions(!showSessions)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-gray-600 w-full"
            >
              <History size={14} />
              <span>历史会话 ({sessions.length})</span>
            </button>
            {showSessions && (
              <div className="space-y-0.5">
                {sessions.map(s => (
                  <button
                    key={s.session_id}
                    onClick={() => handleSessionClick(s)}
                    className="w-full text-left px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50 rounded truncate"
                  >
                    {s.title} · {s.created_at}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>

      {/!* Footer *!/}
      {!collapsed && (
        <div className="p-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">GLM-4.7 Powered</p>
        </div>
      )}
    </aside>
  );
}
*/
