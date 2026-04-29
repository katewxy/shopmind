import { NextRequest } from 'next/server';
import { z } from 'zod';
import { anthropic } from '@/lib/anthropic';
import { buildContentSystemPrompt, buildContentUserPrompt } from '@/lib/prompts/content';
import { PRODUCTS } from '@/lib/mock/products';

const RequestSchema = z.object({
  productIds: z.array(z.string()).min(1).max(10),
  platforms: z.array(z.enum(['shopify', 'etsy', 'tiktok'])).min(1),
});

const ListingSchema = z.object({
  productId: z.string(),
  platform: z.enum(['shopify', 'etsy', 'tiktok', 'amazon']),
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  socialCaption: z.string().optional(),
  adHeadline: z.string().optional(),
  trendMatches: z.array(z.string()),
  generatedAt: z.string(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid request', details: parsed.error.flatten() }, { status: 400 });
  }

  const { productIds, platforms } = parsed.data;
  const products = PRODUCTS.filter(p => productIds.includes(p.id));

  if (products.length === 0) {
    return Response.json({ error: 'No matching products found' }, { status: 404 });
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: buildContentSystemPrompt(),
    messages: [{ role: 'user', content: buildContentUserPrompt(products, platforms) }],
  });

  const rawText = message.content[0].type === 'text' ? message.content[0].text : '';

  let listings;
  try {
    // Strip possible markdown fences Claude sometimes adds
    const cleaned = rawText.replace(/^```[a-z]*\n?/m, '').replace(/```$/m, '').trim();
    listings = JSON.parse(cleaned);
    z.array(ListingSchema).parse(listings);
  } catch {
    return Response.json({ error: 'Failed to parse AI response', raw: rawText }, { status: 500 });
  }

  return Response.json({ listings });
}
