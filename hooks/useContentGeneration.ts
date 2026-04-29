'use client';

import { useState, useCallback } from 'react';
import type { GeneratedListing, Platform } from '@/lib/types/product';
import { useShopStore } from '@/store/shopStore';

export function useContentGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setGeneratedListings } = useShopStore();

  const generate = useCallback(async (productIds: string[], platforms: Platform[]) => {
    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch('/api/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds, platforms }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }

      const data = await res.json() as { listings: GeneratedListing[] };
      setGeneratedListings(data.listings);
      return data.listings;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed';
      setError(msg);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [setGeneratedListings]);

  return { isGenerating, error, generate };
}
