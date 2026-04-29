'use client';

import { useState } from 'react';
import { Check, X, RefreshCw, Send, Loader2 } from 'lucide-react';
import type { CustomerMessage } from '@/lib/types/message';
import { useCustomerService } from '@/hooks/useCustomerService';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface Props {
  message: CustomerMessage;
}

export function ReplyComposer({ message }: Props) {
  const { approveReply, discardReply, refineReply } = useCustomerService();
  const [draft, setDraft] = useState(message.suggestedReply ?? '');
  const [isRefining, setIsRefining] = useState(false);

  const tier = message.confidence;

  if (tier === 'high') {
    return (
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Auto-sent reply</p>
        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
          <p className="text-xs text-gray-700 leading-relaxed">{message.suggestedReply}</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-600">
          <Check className="w-3.5 h-3.5" />
          Sent automatically — no action needed
        </div>
      </div>
    );
  }

  if (tier === 'low') {
    return (
      <div className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Write your reply</p>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="This one needs your personal touch. Write your reply here…"
          rows={5}
        />
        <Button
          size="sm"
          disabled={!draft.trim()}
          onClick={() => approveReply(message.id)}
          className="w-full"
        >
          <Send className="w-3.5 h-3.5" />
          Send Reply
        </Button>
      </div>
    );
  }

  // medium tier
  async function handleRefine() {
    setIsRefining(true);
    const refined = await refineReply(message, draft);
    setDraft(refined);
    setIsRefining(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">AI draft — review before sending</p>
        <button
          onClick={handleRefine}
          disabled={isRefining}
          className="flex items-center gap-1 text-[10px] text-brand-600 hover:underline disabled:opacity-50"
        >
          {isRefining ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
          Refine
        </button>
      </div>
      <Textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={5}
      />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="success"
          disabled={!draft.trim()}
          onClick={() => approveReply(message.id)}
          className="flex-1"
        >
          <Check className="w-3.5 h-3.5" />
          Approve & Send
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => discardReply(message.id)}
        >
          <X className="w-3.5 h-3.5" />
          Discard
        </Button>
      </div>
    </div>
  );
}
