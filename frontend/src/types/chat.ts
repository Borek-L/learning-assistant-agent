export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface SessionInfo {
  session_id: string;
  student_id: string;
  created_at: string;
  title: string;
  message_count: number;
}

export interface SSEChunk {
  content: string;
  done: boolean;
  full_content?: string;
  session_id?: string;
  error?: string;
}
