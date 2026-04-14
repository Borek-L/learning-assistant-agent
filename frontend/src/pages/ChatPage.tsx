import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useStudentStore } from '../stores/studentStore';
import { useChatStore } from '../stores/chatStore';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { useNavigate } from 'react-router-dom';

export default function ChatPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const {
    messages, isStreaming, streamBuffer, error,
    generatePlan, sendMessage, loadSessions, currentSessionId,
  } = useChatStore();

  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useAutoScroll([messages, streamBuffer]);

  // Auto generate plan on first visit with a student
  useEffect(() => {
    if (currentStudent && messages.length === 0 && !isStreaming && !currentSessionId) {
      generatePlan(currentStudent.id);
    }
  }, [currentStudent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load sessions
  useEffect(() => {
    if (currentStudent) {
      loadSessions(currentStudent.id);
    }
  }, [currentStudent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSend = () => {
    if (!input.trim() || isStreaming || !currentStudent) return;
    sendMessage(currentStudent.id, input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // No student - redirect to onboarding
  if (!currentStudent) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <Sparkles size={48} className="text-blue-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">欢迎使用学习助手</h2>
        <p className="text-gray-500 mb-6">请先创建学习档案，AI 将为你量身定制方案</p>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          开始建档
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="h-14 flex items-center px-6 border-b border-gray-100 bg-white shrink-0">
        <h2 className="text-sm font-medium text-gray-800">
          AI 学习助手 · {currentStudent.grade} {currentStudent.subject_group}
        </h2>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-md'
                  : 'bg-white border border-gray-100 text-gray-800 rounded-bl-md shadow-sm'
              }`}
            >
              {msg.role === 'assistant' ? (
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {/* Streaming buffer */}
        {isStreaming && streamBuffer && (
          <div className="flex justify-start">
            <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 text-gray-800 shadow-sm text-sm leading-relaxed">
              <div className="markdown-content streaming-cursor">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {streamBuffer}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {isStreaming && !streamBuffer && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 shadow-sm">
              <Loader2 size={18} className="animate-spin text-blue-500" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-100 bg-white shrink-0">
        <div className="max-w-3xl mx-auto flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
            placeholder="关于学习方案，你还有什么想问的？"
            rows={1}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            style={{ minHeight: '44px', maxHeight: '120px' }}
            onInput={e => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 120) + 'px';
            }}
          />
          <button
            onClick={handleSend}
            disabled={isStreaming || !input.trim()}
            className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
