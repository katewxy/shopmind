export type Platform = 'shopify' | 'etsy' | 'amazon' | 'tiktok';

export interface Product {
  id: string;
  name: string;
  category: string;
  baseDescription: string;
  costPrice: number;
  sellingPrice: number;
  stockCount: number;
  images: string[];
  tags: string[];
  platforms: Platform[];
  createdAt: string;
}

export interface GeneratedListing {
  productId: string;
  platform: Platform;
  title: string;
  description: string;
  tags: string[];
  socialCaption?: string;
  adHeadline?: string;
  trendMatches: string[];
  generatedAt: string;
}
