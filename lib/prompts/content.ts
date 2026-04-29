import type { Product } from '@/lib/types/product';
import { STORE } from '@/lib/mock/store';

const TREND_SIGNALS = [
  { keyword: 'mob wife nails', lift: '+45% searches this week on Etsy' },
  { keyword: 'Y2K aesthetic', lift: '+34% searches this week' },
  { keyword: 'quiet luxury', lift: '+28% searches this week' },
  { keyword: 'coastal grandmother', lift: '+19% searches this week' },
  { keyword: 'coquette aesthetic', lift: '+31% searches this week' },
  { keyword: 'dark academia', lift: '+22% searches this week' },
  { keyword: 'cottagecore', lift: '+17% searches this week' },
];

export function buildContentSystemPrompt(): string {
  return `You generate ecommerce product listings for ${STORE.name}.

BRAND VOICE: ${STORE.brandVoice.tone}
AUDIENCE: ${STORE.brandVoice.audience}
USE THESE PHRASES: ${STORE.brandVoice.signatureKeywords.join(', ')}
NEVER USE: ${STORE.brandVoice.avoidWords.join(', ')}

TRENDING KEYWORDS RIGHT NOW (inject where genuinely relevant):
${TREND_SIGNALS.map(t => `- "${t.keyword}" (${t.lift})`).join('\n')}

PLATFORM REQUIREMENTS:
- etsy: title max 140 chars (SEO-first, keyword-rich), description 300–500 words (storytelling + keywords), exactly 13 tags (single/two-word phrases only)
- shopify: title clean and scannable (max 80 chars), description 100–200 words (benefits-focused), 5–8 tags
- tiktok: title punchy max 60 chars, description 50–80 words (hook + CTA), 5 hashtags as socialCaption

RESPONSE FORMAT:
Return ONLY a valid JSON array. No markdown, no backticks, no explanation. Each object must match this schema exactly:
{
  "productId": string,
  "platform": "etsy" | "shopify" | "tiktok",
  "title": string,
  "description": string,
  "tags": string[],
  "socialCaption": string (for tiktok only, otherwise omit),
  "adHeadline": string (max 30 chars, punchy),
  "trendMatches": string[] (trend keywords you injected, empty array if none),
  "generatedAt": string (ISO timestamp)
}`;
}

export function buildContentUserPrompt(products: Product[], platforms: string[]): string {
  const productList = products.map(p =>
    `ID: ${p.id}
Name: ${p.name}
Category: ${p.category}
Base description: ${p.baseDescription}
Price: $${p.sellingPrice}
Existing tags: ${p.tags.join(', ')}`
  ).join('\n\n---\n\n');

  return `Generate listings for the following ${products.length} product(s) on these platforms: ${platforms.join(', ')}.

PRODUCTS:
${productList}

Return a flat JSON array with one object per product-platform combination (${products.length} products × ${platforms.length} platforms = ${products.length * platforms.length} objects total).`;
}
