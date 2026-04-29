import { CheckCircle2, AlertCircle, XCircle, Bot } from 'lucide-react';
import type { ConfidenceTier } from '@/lib/types/message';
import { cn } from '@/lib/utils';

interface Props {
  tier: ConfidenceTier;
  score: number;
  reasoning: string;
}

const TIER_CONFIG = {
  high: {
    icon: CheckCircle2,
    label: 'Auto-handled',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200',
    bar: 'bg-emerald-500',
  },
  medium: {
    icon: AlertCircle,
    label: 'Needs your review',
    color: 'text-amber-700',
    bg: 'bg-amber-50 border-amber-200',
    bar: 'bg-amber-500',
  },
  low: {
    icon: XCircle,
    label: 'Flagged for you',
    color: 'text-red-700',
    bg: 'bg-red-50 border-red-200',
    bar: 'bg-red-500',
  },
};

export function ConfidenceGate({ tier, score, reasoning }: Props) {
  const config = TIER_CONFIG[tier];
  const Icon = config.icon;

  return (
    <div className={cn('rounded-xl border p-4 space-y-3', config.bg)}>
      <div className="flex items-center gap-2">
        <Icon className={cn('w-4 h-4', config.color)} />
        <span className={cn('text-xs font-semibold', config.color)}>{config.label}</span>
        <span className={cn('ml-auto text-xs font-bold tabular-nums', config.color)}>{score}%</span>
      </div>

      {/* Score bar */}
      <div className="h-1.5 rounded-full bg-black/10">
        <div
          className={cn('h-full rounded-full', config.bar)}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Reasoning */}
      <div className="flex items-start gap-2">
        <Bot className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-600 leading-relaxed">{reasoning}</p>
      </div>
    </div>
  );
}
