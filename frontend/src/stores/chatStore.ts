import { create } from 'zustand';
import type { ChatMessage, SessionInfo } from '../types/chat';
import { chatApi } from '../api/chat';

interface ChatStore {
  messages: ChatMessage[];
  currentSessionId: string | null;
  sessions: SessionInfo[];
  isStreaming: boolean;
  streamBuffer: string;
  error: string | null;

  generatePlan: (studentId: string) => Promise<void>;
  sendMessage: (studentId: string, message: string) => Promise<void>;
  loadSessions: (studentId: string) => Promise<void>;
  loadHistory: (sessionId: string) => Promise<void>;
  setCurrentSession: (sessionId: string) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>()((set, get) => ({
  messages: [],
  currentSessionId: null,
  sessions: [],
  isStreaming: false,
  streamBuffer: '',
  error: null,

  generatePlan: async (studentId) => {
    set({ isStreaming: true, streamBuffer: '', error: null, messages: [] });
    await chatApi.streamPlan(studentId, {
      onChunk: (content) => {
        set(s => ({ streamBuffer: s.streamBuffer + content }));
      },
      onDone: (fullContent, sessionId) => {
        set(s => ({
          isStreaming: false,
          streamBuffer: '',
          currentSessionId: sessionId || s.currentSessionId,
          messages: [...s.messages, { role: 'assistant', content: fullContent }],
        }));
        // Refresh sessions
        chatApi.getSessions(studentId).then(sessions => set({ sessions })).catch(() => {});
      },
      onError: (error) => {
        set({ isStreaming: false, error });
      },
    });
  },

  sendMessage: async (studentId, message) => {
    const { currentSessionId } = get();
    if (!currentSessionId) return;

    set(s => ({
      messages: [...s.messages, { role: 'user', content: message }],
      isStreaming: true,
      streamBuffer: '',
      error: null,
    }));

    await chatApi.streamMessage(studentId, currentSessionId, message, {
      onChunk: (content) => {
        set(s => ({ streamBuffer: s.streamBuffer + content }));
      },
      onDone: (fullContent) => {
        set(s => ({
          isStreaming: false,
          streamBuffer: '',
          messages: [...s.messages, { role: 'assistant', content: fullContent }],
        }));
      },
      onError: (error) => {
        set({ isStreaming: false, error });
      },
    });
  },

  loadSessions: async (studentId) => {
    try {
      const sessions = await chatApi.getSessions(studentId);
      set({ sessions });
    } catch {
      // Ignore
    }
  },

  loadHistory: async (sessionId) => {
    try {
      const messages = await chatApi.getHistory(sessionId);
      set({ messages, currentSessionId: sessionId });
    } catch {
      // Ignore
    }
  },

  setCurrentSession: (sessionId) => {
    set({ currentSessionId: sessionId });
  },

  clearChat: () => {
    set({ messages: [], currentSessionId: null, streamBuffer: '', isStreaming: false, error: null });
  },
}));
