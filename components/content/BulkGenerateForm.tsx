'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { PRODUCTS } from '@/lib/mock/products';
import { useShopStore } from '@/store/shopStore';
import { useContentGeneration } from '@/hooks/useContentGeneration';
import { Button } from '@/components/ui/button';
import type { Platform } from '@/lib/types/product';

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'etsy',    label: 'Etsy' },
  { id: 'shopify', label: 'Shopify' },
  { id: 'tiktok',  label: 'TikTok' },
];

interface Props {
  onGenerated: () => void;
}

export function BulkGenerateForm({ onGenerated }: Props) {
  const { selectedProductIds, toggleProduct, selectAllProducts, clearSelection } = useShopStore();
  const { isGenerating, error, generate } = useContentGeneration();
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<Platform>>(new Set(['etsy', 'shopify']));

  const allSelected = selectedProductIds.size === PRODUCTS.length;

  function togglePlatform(p: Platform) {
    setSelectedPlatforms(prev => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });
  }

  async function handleGenerate() {
    if (selectedProductIds.size === 0 || selectedPlatforms.size === 0) return;
    const ids = Array.from(selectedProductIds).slice(0, 5); // cap at 5 for demo
    const platforms = Array.from(selectedPlatforms);
    const result = await generate(ids, platforms);
    if (result) onGenerated();
  }

  return (
    <div className="space-y-5">
      {/* Platform selector */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Platforms</p>
        <div className="flex gap-2">
          {PLATFORMS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => togglePlatform(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedPlatforms.has(id)
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Product list */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Products ({selectedProductIds.size} selected)
          </p>
          <button
            onClick={() => allSelected ? clearSelection() : selectAllProducts(PRODUCTS.map(p => p.id))}
            className="text-xs text-brand-600 hover:underline"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        </div>

        <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
          {PRODUCTS.map(product => {
            const selected = selectedProductIds.has(product.id);
            return (
              <label
                key={product.id}
                className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                  selected ? 'border-brand-200 bg-brand-50' : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleProduct(product.id)}
                  className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{product.name}</p>
                  <p className="text-[10px] text-gray-400">${product.sellingPrice} · {product.stockCount} in stock</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {selectedProductIds.size > 5 && (
        <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
          Demo limit: generating for the first 5 selected products.
        </p>
      )}

      {error && (
        <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <Button
        onClick={handleGenerate}
        disabled={isGenerating || selectedProductIds.size === 0 || selectedPlatforms.size === 0}
        className="w-full"
      >
        {isGenerating ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
        ) : (
          <><Sparkles className="w-4 h-4" /> Generate Listings</>
        )}
      </Button>
    </div>
  );
}
