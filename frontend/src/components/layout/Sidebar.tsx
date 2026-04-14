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
      {/* Logo area */}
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

      {/* Student info card */}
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

      {/* Nav */}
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

        {/* Session history */}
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

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">GLM-4.7 Powered</p>
        </div>
      )}
    </aside>
  );
}
