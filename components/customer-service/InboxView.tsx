'use client';

import { useState } from 'react';
import { Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import type { CustomerMessage, ConfidenceTier } from '@/lib/types/message';
import { useCustomerService } from '@/hooks/useCustomerService';
import { ConfidenceGate } from './ConfidenceGate';
import { ReplyComposer } from './ReplyComposer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, truncate } from '@/lib/utils';

const TIER_CONFIG: Record<ConfidenceTier, { label: string; badgeVariant: 'success' | 'warning' | 'destructive' }> = {
  high:   { label: 'Auto-handled',    badgeVariant: 'success' },
  medium: { label: 'Needs review',    badgeVariant: 'warning' },
  low:    { label: 'Flagged',         badgeVariant: 'destructive' },
};

function MessageRow({
  msg,
  isOpen,
  onToggle,
}: {
  msg: CustomerMessage;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const isAnalyzing = msg.status === 'analyzing';
  const hasAnalysis = msg.confidence !== undefined;

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 bg-white hover:bg-gray-50 transition-colors text-left"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
          {msg.customerName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-900">{msg.customerName}</p>
            {isAnalyzing && <Loader2 className="w-3 h-3 animate-spin text-brand-500" />}
            {hasAnalysis && (
              <Badge variant={TIER_CONFIG[msg.confidence!].badgeVariant} className="text-[9px]">
                {TIER_CONFIG[msg.confidence!].label}
              </Badge>
            )}
            {msg.confidence && (
              <span className="text-[10px] text-gray-400 tabular-nums ml-auto shrink-0">
                {msg.confidenceScore}%
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 truncate">{truncate(msg.body, 72)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">{formatDate(msg.timestamp)}</p>
        </div>
        <span className="text-gray-400 shrink-0">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-4">
          {/* Original message */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Customer message</p>
            <p className="text-sm text-gray-700 bg-white border border-gray-100 rounded-xl p-3 leading-relaxed">
              {msg.body}
            </p>
          </div>

          {hasAnalysis && msg.confidence && msg.confidenceScore !== undefined && msg.reasoning && (
            <>
              <ConfidenceGate
                tier={msg.confidence}
                score={msg.confidenceScore}
                reasoning={msg.reasoning}
              />
              <ReplyComposer message={msg} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function TierSection({
  tier,
  messages,
  openId,
  setOpenId,
}: {
  tier: ConfidenceTier;
  messages: CustomerMessage[];
  openId: string | null;
  setOpenId: (id: string | null) => void;
}) {
  const [collapsed, setCollapsed] = useState(tier === 'high');
  const config = TIER_CONFIG[tier];

  if (messages.length === 0) return null;

  return (
    <section className="space-y-2">
      <button
        onClick={() => setCollapsed(c => !c)}
        className="flex items-center gap-2 w-full text-left"
      >
        {collapsed ? <ChevronRight className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        <Badge variant={config.badgeVariant}>{config.label}</Badge>
        <span className="text-xs text-gray-500">{messages.length} message{messages.length !== 1 ? 's' : ''}</span>
      </button>

      {!collapsed && messages.map(msg => (
        <MessageRow
          key={msg.id}
          msg={msg}
          isOpen={openId === msg.id}
          onToggle={() => setOpenId(openId === msg.id ? null : msg.id)}
        />
      ))}
    </section>
  );
}

export function InboxView() {
  const { messages, highCount, mediumCount, lowCount, pendingCount, analyzeMessage } = useCustomerService();
  const [openId, setOpenId] = useState<string | null>(null);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false);

  const pending  = messages.filter(m => m.status === 'pending');
  const high     = messages.filter(m => m.confidence === 'high');
  const medium   = messages.filter(m => m.confidence === 'medium');
  const low      = messages.filter(m => m.confidence === 'low');
  const analyzing = messages.filter(m => m.status === 'analyzing');

  async function analyzeAll() {
    setIsAnalyzingAll(true);
    for (const msg of pending) {
      await analyzeMessage(msg);
    }
    setIsAnalyzingAll(false);
  }

  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Auto-handled', value: highCount,   color: 'text-emerald-600' },
          { label: 'Need review',  value: mediumCount,  color: 'text-amber-600' },
          { label: 'Flagged',      value: lowCount,     color: 'text-red-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Analyze button */}
      {pendingCount > 0 && (
        <Button
          onClick={analyzeAll}
          disabled={isAnalyzingAll || analyzing.length > 0}
          className="w-full"
        >
          {isAnalyzingAll ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing {pendingCount} messages…</>
          ) : (
            <>Analyze {pendingCount} pending message{pendingCount !== 1 ? 's' : ''}</>
          )}
        </Button>
      )}

      {/* Pending messages (not yet analyzed) */}
      {pending.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Pending</Badge>
            <span className="text-xs text-gray-500">{pending.length} not yet analyzed</span>
          </div>
          {pending.map(msg => (
            <MessageRow
              key={msg.id}
              msg={msg}
              isOpen={openId === msg.id}
              onToggle={() => setOpenId(openId === msg.id ? null : msg.id)}
            />
          ))}
        </section>
      )}

      <TierSection tier="medium" messages={medium} openId={openId} setOpenId={setOpenId} />
      <TierSection tier="low"    messages={low}    openId={openId} setOpenId={setOpenId} />
      <TierSection tier="high"   messages={high}   openId={openId} setOpenId={setOpenId} />
    </div>
  );
}
