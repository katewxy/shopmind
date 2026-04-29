'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Zap } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { SuggestionChips } from './SuggestionChips';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { STORE } from '@/lib/mock/store';

export function ChatInterface() {
  const { messages, isStreaming, pendingAction, sendMessage, clearAction } = useChat();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    sendMessage(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="pb-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-6 py-16 px-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Hey {STORE.ownerName}! 👋</h2>
                <p className="text-sm text-gray-500 mt-1 max-w-sm">
                  I&apos;m ShopMind, your AI business partner for {STORE.name}. Tell me what you need, or pick a quick action below.
                </p>
              </div>
              <SuggestionChips onSelect={(p) => sendMessage(p)} />
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              {isStreaming && messages[messages.length - 1]?.role === 'user' && (
                <TypingIndicator />
              )}
              {pendingAction && (
                <div className="flex justify-start px-4 py-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      clearAction();
                      if (pendingAction.path) router.push(pendingAction.path);
                    }}
                  >
                    {pendingAction.label}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
        <div ref={bottomRef} />
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-gray-100 bg-white p-4">
        {!isEmpty && !isStreaming && (
          <div className="mb-3">
            <SuggestionChips onSelect={(p) => sendMessage(p)} />
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask ShopMind anything…"
            className="flex-1 resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 max-h-32 overflow-y-auto"
            style={{ minHeight: '42px' }}
          />
          <Button
            type="submit"
            disabled={!input.trim() || isStreaming}
            size="icon"
            className="shrink-0 rounded-xl"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
