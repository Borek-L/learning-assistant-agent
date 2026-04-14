import client from './client';
import { fetchSSE } from './sse';
import type { ChatMessage, SessionInfo } from '../types/chat';

interface SSECallbacks {
  onChunk: (content: string) => void;
  onDone: (fullContent: string, sessionId?: string) => void;
  onError: (error: string) => void;
}

export const chatApi = {
  streamPlan: (studentId: string, callbacks: SSECallbacks) =>
    fetchSSE('/api/chat/plan', { student_id: studentId }, callbacks),

  streamMessage: (studentId: string, sessionId: string, message: string, callbacks: SSECallbacks) =>
    fetchSSE('/api/chat/message', { student_id: studentId, session_id: sessionId, message }, callbacks),

  getSessions: (studentId: string) =>
    client.get<SessionInfo[]>(`/chat/sessions/${studentId}`).then(r => r.data),

  getHistory: (sessionId: string) =>
    client.get<ChatMessage[]>(`/chat/history/${sessionId}`).then(r => r.data),
};
