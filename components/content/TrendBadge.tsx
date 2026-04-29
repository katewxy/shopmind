import { TrendingUp } from 'lucide-react';

export function TrendBadge({ keyword }: { keyword: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700">
      <TrendingUp className="w-2.5 h-2.5" />
      {keyword}
    </span>
  );
}
