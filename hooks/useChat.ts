'use client';

import { useState, useCallback } from 'react';
import type { ChatMessage, ChatAction } from '@/lib/types/chat';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingAction, setPendingAction] = useState<ChatAction | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const aiMsgId = `a_${Date.now()}`;
    const aiMsg: ChatMessage = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setIsStreaming(true);
    setPendingAction(null);

    const history = [...messages, userMsg].map(({ role, content }) => ({ role, content }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;

          try {
            const parsed = JSON.parse(data) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === aiMsgId ? { ...m, content: m.content + parsed.text } : m
                )
              );
            }
          } catch {
            // Malformed chunk — skip
          }
        }
      }

      // Extract ACTION block from final message
      setMessages((prev) => {
        const final = prev.find((m) => m.id === aiMsgId);
        if (!final) return prev;

        const actionMatch = final.content.match(/ACTION:(\{.*\})/s);
        if (actionMatch) {
          try {
            const action = JSON.parse(actionMatch[1]) as ChatAction;
            setPendingAction(action);
          } catch {/* ignore */}
          const cleanContent = final.content.replace(/ACTION:\{.*\}/s, '').trim();
          return prev.map((m) => (m.id === aiMsgId ? { ...m, content: cleanContent } : m));
        }
        return prev;
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Something went wrong';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId ? { ...m, content: `Sorry, I hit an error: ${errMsg}` } : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }, [messages]);

  const clearAction = useCallback(() => setPendingAction(null), []);

  return { messages, isStreaming, pendingAction, sendMessage, clearAction };
}
