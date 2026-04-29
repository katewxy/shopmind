import type { StorePolicy } from '@/lib/types/message';

export const STORE = {
  name: 'Luna Nails Studio',
  ownerName: 'Luna',
  platforms: ['etsy', 'shopify'] as const,
  monthlyRevenue: 8500,
  topCategories: ['nail wraps', 'press-on nails', 'nail art kits'],
  brandVoice: {
    tone: 'playful, trendy, Gen Z-forward',
    audience: 'women 18–34, nail art enthusiasts, beauty lovers',
    avoidWords: ['luxury', 'premium', 'artisan', 'handcrafted'],
    signatureKeywords: ['express yourself', 'salon-quality', 'nail game', 'obsessed', 'slay'],
  },
  stats: {
    totalProducts: 20,
    pendingMessages: 7,
    autoHandledToday: 47,
    averageResponseTime: '2 min',
  },
};

export const STORE_POLICY: StorePolicy = {
  returnWindowDays: 30,
  shippingEstimateDays: '3–5 business days',
  supportEmail: 'hello@lunabails.studio',
  customPolicies: [
    'Press-ons are final sale if the adhesive tab has been removed.',
    'Nail wraps that have been applied cannot be returned.',
    'We offer a full replacement for items damaged during shipping — photo required.',
    'Custom orders are non-refundable once production begins.',
    'International orders may take 10–21 business days.',
  ],
};
