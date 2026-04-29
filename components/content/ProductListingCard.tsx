'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { GeneratedListing, Platform } from '@/lib/types/product';
import type { Product } from '@/lib/types/product';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendBadge } from './TrendBadge';

interface Props {
  product: Product;
  listings: GeneratedListing[];
}

const PLATFORM_LABELS: Record<Platform, string> = {
  etsy: 'Etsy',
  shopify: 'Shopify',
  tiktok: 'TikTok',
  amazon: 'Amazon',
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button onClick={copy} className="text-gray-400 hover:text-brand-600 transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export function ProductListingCard({ product, listings }: Props) {
  const platforms = [...new Set(listings.map(l => l.platform))] as Platform[];
  const [activePlatform, setActivePlatform] = useState<Platform>(platforms[0]);
  const listing = listings.find(l => l.platform === activePlatform);

  if (!listing) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm">{product.name}</CardTitle>
          <Badge variant="secondary" className="text-[10px] shrink-0">
            {product.category}
          </Badge>
        </div>
        {listing.trendMatches.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {listing.trendMatches.map(t => <TrendBadge key={t} keyword={t} />)}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Platform tabs */}
        <div className="flex gap-1">
          {platforms.map(p => (
            <button
              key={p}
              onClick={() => setActivePlatform(p)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                activePlatform === p
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {PLATFORM_LABELS[p]}
            </button>
          ))}
        </div>

        {/* Title */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Title</p>
            <CopyButton text={listing.title} />
          </div>
          <p className="text-sm text-gray-800 font-medium">{listing.title}</p>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Description</p>
            <CopyButton text={listing.description} />
          </div>
          <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">{listing.description}</p>
        </div>

        {/* Tags */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Tags ({listing.tags.length})
            </p>
            <CopyButton text={listing.tags.join(', ')} />
          </div>
          <div className="flex flex-wrap gap-1">
            {listing.tags.map(tag => (
              <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Social caption (TikTok) */}
        {listing.socialCaption && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Caption</p>
              <CopyButton text={listing.socialCaption} />
            </div>
            <p className="text-xs text-gray-600 italic">{listing.socialCaption}</p>
          </div>
        )}

        {/* Ad headline */}
        {listing.adHeadline && (
          <div className="rounded-lg bg-brand-50 border border-brand-100 p-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-600">Ad Headline</p>
              <CopyButton text={listing.adHeadline} />
            </div>
            <p className="text-sm font-semibold text-brand-800">{listing.adHeadline}</p>
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            const all = `TITLE:\n${listing.title}\n\nDESCRIPTION:\n${listing.description}\n\nTAGS:\n${listing.tags.join(', ')}`;
            navigator.clipboard.writeText(all);
          }}
        >
          Copy All Fields
        </Button>
      </CardContent>
    </Card>
  );
}
