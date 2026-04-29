import { NextRequest } from 'next/server';
import { z } from 'zod';
import { anthropic } from '@/lib/anthropic';
import { STORE } from '@/lib/mock/store';
import { PRODUCTS } from '@/lib/mock/products';

const RequestSchema = z.object({
  productId: z.string(),
  platform: z.enum(['tiktok', 'instagram', 'pinterest']),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { productId, platform } = parsed.data;
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) {
    return Response.json({ error: 'Product not found' }, { status: 404 });
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: `You write social media captions for ${STORE.name}. Tone: ${STORE.brandVoice.tone}. Audience: ${STORE.brandVoice.audience}. Use emojis. End with 3–5 hashtags.`,
    messages: [{
      role: 'user',
      content: `Write a ${platform} caption for: ${product.name}. Description: ${product.baseDescription}. Price: $${product.sellingPrice}. Return ONLY the caption text, no labels.`,
    }],
  });

  const caption = message.content[0].type === 'text' ? message.content[0].text : '';
  return Response.json({ caption, productId, platform });
}
