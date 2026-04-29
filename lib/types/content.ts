import type { Platform } from './product';

export interface ContentRequest {
  productIds: string[];
  platforms: Platform[];
}

export interface ContentResult {
  listings: import('./product').GeneratedListing[];
  generatedAt: string;
}
