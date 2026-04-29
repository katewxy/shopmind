import { NextRequest } from 'next/server';
import { z } from 'zod';
import { anthropic } from '@/lib/anthropic';
import { buildReplySystemPrompt, buildReplyUserPrompt } from '@/lib/prompts/customer-service';

const RequestSchema = z.object({
  originalMessage: z.string(),
  draft: z.string(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { originalMessage, draft } = parsed.data;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: buildReplySystemPrompt(),
    messages: [{ role: 'user', content: buildReplyUserPrompt(originalMessage, draft) }],
  });

  const refinedReply = message.content[0].type === 'text' ? message.content[0].text.trim() : draft;
  return Response.json({ refinedReply });
}
