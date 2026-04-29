'use client';

import { usePathname } from 'next/navigation';
import { Sparkles, MessageSquare, Headphones } from 'lucide-react';

const PAGE_META: Record<string, { title: string; subtitle: string; icon: React.ReactNode }> = {
  '/chat':             { title: 'Chat',             subtitle: 'Ask ShopMind anything about your store', icon: <MessageSquare className="w-4 h-4" /> },
  '/content':          { title: 'Content Engine',   subtitle: 'Generate listings, captions & ad copy',  icon: <Sparkles className="w-4 h-4" /> },
  '/customer-service': { title: 'Customer Service', subtitle: 'AI-powered inbox with confidence gating', icon: <Headphones className="w-4 h-4" /> },
};

export function Header() {
  const path = usePathname();
  const meta = PAGE_META[path] ?? { title: 'ShopMind', subtitle: 'AI Co-Pilot', icon: null };

  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-100 px-6 py-4">
      <div className="flex items-center gap-2.5">
        <span className="text-brand-600">{meta.icon}</span>
        <div>
          <h1 className="text-sm font-semibold text-gray-900">{meta.title}</h1>
          <p className="text-xs text-gray-500">{meta.subtitle}</p>
        </div>
      </div>
    </header>
  );
}
