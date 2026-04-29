import { NextRequest } from 'next/server';
import { z } from 'zod';
import { anthropic } from '@/lib/anthropic';
import { buildAnalysisSystemPrompt, buildAnalysisUserPrompt } from '@/lib/prompts/customer-service';
import type { CustomerMessage } from '@/lib/types/message';

const AnalysisSchema = z.object({
  confidence: z.enum(['high', 'medium', 'low']),
  confidenceScore: z.number().min(0).max(100),
  reasoning: z.string(),
  suggestedReply: z.string(),
  autoSend: z.boolean(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const msg = body.message as CustomerMessage;

  if (!msg?.id || !msg?.body) {
    return Response.json({ error: 'Invalid message payload' }, { status: 400 });
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: buildAnalysisSystemPrompt(),
    messages: [{ role: 'user', content: buildAnalysisUserPrompt(msg) }],
  });

  const rawText = message.content[0].type === 'text' ? message.content[0].text : '';

  let analysis;
  try {
    const cleaned = rawText.replace(/^```[a-z]*\n?/m, '').replace(/```$/m, '').trim();
    analysis = AnalysisSchema.parse(JSON.parse(cleaned));
  } catch {
    return Response.json({ error: 'Failed to parse AI response', raw: rawText }, { status: 500 });
  }

  return Response.json(analysis);
}
