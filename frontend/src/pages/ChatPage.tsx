import { useEffect, useRef, useState, useCallback } from 'react';
import { Send, Loader2, AlertCircle, Sparkles, ChevronDown, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useStudentStore } from '../stores/studentStore';
import { useChatStore } from '../stores/chatStore';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { useNavigate } from 'react-router-dom';

// Quick action suggestions
const QUICK_ACTIONS = [
  '今天的重点是什么？',
  '帮我规划明天的学习',
  '这道题怎么做？',
  '我的薄弱点在哪里？'
];

export default function ChatPage() {
  const navigate = useNavigate();
  const currentStudent = useStudentStore(s => s.currentStudent);
  const {
    messages, isStreaming, streamBuffer, error,
    generatePlan, sendMessage, loadSessions, currentSessionId,
  } = useChatStore();

  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useAutoScroll([messages, streamBuffer]);
  const containerRef = useRef<HTMLDivElement>(null);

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

  // Handle scroll to show/hide scroll button
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom && messages.length > 0);
    }
  }, [messages.length]);

  // Scroll to bottom
  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const handleSend = () => {
    if (!input.trim() || isStreaming || !currentStudent) return;
    sendMessage(currentStudent.id, input.trim());
    setInput('');
    setShowScrollButton(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickAction = (action: string) => {
    if (!currentStudent || isStreaming) return;
    sendMessage(currentStudent.id, action);
    setShowScrollButton(false);
  };

  const handleCopy = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // No student - redirect to onboarding
  if (!currentStudent) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-xl shadow-blue-500/20 animate-fade-in">
          <Sparkles size={36} className="text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2 animate-fade-in-up">欢迎使用学习助手</h2>
        <p className="text-gray-500 mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          请先创建学习档案，AI 将为你量身定制方案
        </p>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up"
          style={{ animationDelay: '200ms' }}
        >
          开始建档
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-6 border-b border-gray-100 bg-white/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-gray-800">
              AI 学习助手 · {currentStudent.grade} {currentStudent.subject_group}
            </h2>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={(el) => {
          (scrollRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
          (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        }}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-4 space-y-4"
      >
        {/* Quick actions for empty state */}
        {messages.length === 0 && !isStreaming && (
          <div className="flex flex-wrap gap-2 justify-center mt-8 animate-fade-in-up">
            {QUICK_ACTIONS.map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAction(action)}
                className="px-4 py-2 rounded-full text-sm bg-white border border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all duration-200 shadow-sm"
              >
                {action}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex animate-fade-in-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            style={{ animationDelay: '50ms' }}
          >
            <div
              className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-md shadow-lg shadow-blue-500/20'
                  : 'bg-white border border-gray-100 text-gray-800 rounded-bl-md shadow-card hover:shadow-card-hover transition-shadow duration-200'
              }`}
            >
              {msg.role === 'assistant' ? (
                <div className="relative group">
                  {/* Copy button for AI messages */}
                  <button
                    onClick={() => handleCopy(msg.content, `msg-${i}`)}
                    className="absolute -top-2 -right-2 p-1.5 rounded-lg bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-gray-200"
                    title="复制"
                  >
                    {copiedId === `msg-${i}` ? (
                      <Check size={14} className="text-green-600" />
                    ) : (
                      <Copy size={14} className="text-gray-500" />
                    )}
                  </button>
                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {/* Streaming buffer with enhanced cursor */}
        {isStreaming && streamBuffer && (
          <div className="flex justify-start animate-fade-in-up">
            <div className="max-w-[75%] px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 text-gray-800 shadow-card text-sm leading-relaxed">
              <div
                className="markdown-content"
                style={{ willChange: 'contents' }}
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {streamBuffer}
                </ReactMarkdown>
                <span className="inline-block w-2 h-4 ml-0.5 bg-blue-600 animate-blink" />
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator - skeleton style */}
        {isStreaming && !streamBuffer && (
          <div className="flex justify-start animate-fade-in-up">
            <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 shadow-card">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex justify-center animate-fade-in-up">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm shadow-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Spacer for scroll */}
        <div className="h-4" />
      </div>

      {/* Scroll to bottom button */}
      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-lg flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 animate-fade-in"
        >
          <ChevronDown size={16} />
          滚动到底部
        </button>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-100 bg-white/80 backdrop-blur-sm shrink-0">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 bg-white rounded-2xl border border-gray-200 px-4 py-3 shadow-sm focus-within:shadow-md focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-200">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              placeholder="关于学习方案，你还有什么想问的？"
              rows={1}
              className="flex-1 resize-none focus:outline-none text-sm disabled:opacity-50 bg-transparent"
              style={{ minHeight: '24px', maxHeight: '120px' }}
              onInput={e => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 120) + 'px';
              }}
            />
            <button
              onClick={handleSend}
              disabled={isStreaming || !input.trim()}
              className={`p-2.5 rounded-xl transition-all duration-200 shrink-0 ${
                input.trim() && !isStreaming
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 btn-press'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">
            按 Enter 发送，Shift + Enter 换行
          </p>
        </div>
      </div>
    </div>
  );
}
/*
旧版本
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
      {/!* Header *!/}
      <div className="h-14 flex items-center px-6 border-b border-gray-100 bg-white shrink-0">
        <h2 className="text-sm font-medium text-gray-800">
          AI 学习助手 · {currentStudent.grade} {currentStudent.subject_group}
        </h2>
      </div>

      {/!* Messages *!/}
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

        {/!* Streaming buffer *!/}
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

        {/!* Loading indicator *!/}
        {isStreaming && !streamBuffer && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 shadow-sm">
              <Loader2 size={18} className="animate-spin text-blue-500" />
            </div>
          </div>
        )}

        {/!* Error *!/}
        {error && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/!* Input *!/}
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
*/
