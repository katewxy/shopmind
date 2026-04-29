'use client';

import { useCallback } from 'react';
import type { ConfidenceAnalysis, CustomerMessage } from '@/lib/types/message';
import { useShopStore } from '@/store/shopStore';

export function useCustomerService() {
  const { messages, updateMessage } = useShopStore();

  const analyzeMessage = useCallback(async (msg: CustomerMessage) => {
    updateMessage(msg.id, { status: 'analyzing' });

    try {
      const res = await fetch('/api/customer-service/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const analysis = await res.json() as ConfidenceAnalysis;

      updateMessage(msg.id, {
        confidence: analysis.confidence,
        confidenceScore: analysis.confidenceScore,
        reasoning: analysis.reasoning,
        suggestedReply: analysis.suggestedReply,
        status: analysis.autoSend ? 'auto-replied' : analysis.confidence === 'low' ? 'flagged' : 'needs-review',
      });
    } catch {
      // Revert to pending on error — keeps mock data visible
      updateMessage(msg.id, { status: 'pending' });
    }
  }, [updateMessage]);

  const approveReply = useCallback((id: string) => {
    updateMessage(id, { status: 'resolved' });
  }, [updateMessage]);

  const discardReply = useCallback((id: string) => {
    updateMessage(id, { status: 'flagged', suggestedReply: undefined });
  }, [updateMessage]);

  const refineReply = useCallback(async (msg: CustomerMessage, draft: string) => {
    const res = await fetch('/api/customer-service/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalMessage: msg.body, draft }),
    });
    if (!res.ok) return draft;
    const data = await res.json() as { refinedReply: string };
    updateMessage(msg.id, { suggestedReply: data.refinedReply });
    return data.refinedReply;
  }, [updateMessage]);

  const highCount = messages.filter(m => m.confidence === 'high').length;
  const mediumCount = messages.filter(m => m.confidence === 'medium').length;
  const lowCount = messages.filter(m => m.confidence === 'low').length;
  const pendingCount = messages.filter(m => m.status === 'pending').length;

  return {
    messages,
    highCount,
    mediumCount,
    lowCount,
    pendingCount,
    analyzeMessage,
    approveReply,
    discardReply,
    refineReply,
  };
}
