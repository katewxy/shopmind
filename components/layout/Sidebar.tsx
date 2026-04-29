'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Sparkles, Headphones, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STORE } from '@/lib/mock/store';

const NAV = [
  { href: '/chat',             icon: MessageSquare, label: 'Chat',             desc: 'AI co-pilot' },
  { href: '/content',          icon: Sparkles,      label: 'Content Engine',   desc: 'Generate listings' },
  { href: '/customer-service', icon: Headphones,    label: 'Customer Service', desc: 'Inbox manager' },
];

export function Sidebar() {
  const path = usePathname();

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-[#1a0533] text-white shrink-0 h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">ShopMind</p>
            <p className="text-xs text-white/50">AI Co-Pilot</p>
          </div>
        </div>
      </div>

      {/* Store info */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-sm font-bold">
            L
          </div>
          <div>
            <p className="text-sm font-medium">{STORE.name}</p>
            <p className="text-xs text-white/50">Etsy · Shopify</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ href, icon: Icon, label, desc }) => {
          const active = path === href || path.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-brand-600 text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <div>
                <p className="font-medium leading-tight">{label}</p>
                <p className={cn('text-xs', active ? 'text-white/70' : 'text-white/40')}>{desc}</p>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Stats footer */}
      <div className="p-4 border-t border-white/10 text-xs text-white/40 space-y-1">
        <p>20 products · 2 platforms</p>
        <p>{STORE.stats.autoHandledToday} messages auto-handled today</p>
      </div>
    </aside>
  );
}
