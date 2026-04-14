import type { SSEChunk } from '../types/chat';

interface SSECallbacks {
  onChunk: (content: string) => void;
  onDone: (fullContent: string, sessionId?: string) => void;
  onError: (error: string) => void;
}

export async function fetchSSE(url: string, body: object, callbacks: SSECallbacks) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    callbacks.onError(`HTTP ${response.status}: ${response.statusText}`);
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError('No response body');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;

      try {
        const chunk: SSEChunk = JSON.parse(trimmed.slice(6));
        if (chunk.error) {
          callbacks.onError(chunk.error);
          return;
        }
        if (chunk.done) {
          callbacks.onDone(chunk.full_content || '', chunk.session_id);
        } else {
          callbacks.onChunk(chunk.content);
        }
      } catch {
        // Skip malformed lines
      }
    }
  }
}
