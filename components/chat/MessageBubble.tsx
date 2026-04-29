import { formatDate } from '@/lib/utils';
import type { ChatMessage } from '@/lib/types/chat';

interface Props {
  message: ChatMessage;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-end gap-2.5 px-4 py-1.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mb-1">
          S
        </div>
      )}
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-brand-600 text-white rounded-br-sm'
              : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm'
          }`}
        >
          {message.content || <span className="opacity-40 italic">Thinking…</span>}
        </div>
        <span className="text-[10px] text-gray-400 px-1">{formatDate(message.timestamp)}</span>
      </div>
    </div>
  );
}
