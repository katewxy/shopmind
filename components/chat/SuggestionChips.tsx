'use client';

import { Sparkles, Headphones, TrendingUp, Package } from 'lucide-react';

interface Suggestion {
  icon: React.ReactNode;
  label: string;
  prompt: string;
}

const SUGGESTIONS: Suggestion[] = [
  { icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Write listings',       prompt: 'Write Etsy and Shopify listings for my top 5 products.' },
  { icon: <Headphones className="w-3.5 h-3.5" />, label: 'Check inbox',         prompt: 'What messages need my attention today?' },
  { icon: <TrendingUp className="w-3.5 h-3.5" />, label: 'What\'s trending?',   prompt: 'What nail trends are popular right now and which of my products should I promote?' },
  { icon: <Package className="w-3.5 h-3.5" />, label: 'Low stock alert',      prompt: 'Which products are running low on stock and what should I reorder?' },
];

interface Props {
  onSelect: (prompt: string) => void;
}

export function SuggestionChips({ onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2 justify-center px-4">
      {SUGGESTIONS.map((s) => (
        <button
          key={s.label}
          onClick={() => onSelect(s.prompt)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-brand-700 text-xs font-medium hover:bg-brand-100 transition-colors"
        >
          {s.icon}
          {s.label}
        </button>
      ))}
    </div>
  );
}
