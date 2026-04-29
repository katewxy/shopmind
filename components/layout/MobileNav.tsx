'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Sparkles, Headphones } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/chat',             icon: MessageSquare, label: 'Chat' },
  { href: '/content',          icon: Sparkles,      label: 'Content' },
  { href: '/customer-service', icon: Headphones,    label: 'Inbox' },
];

export function MobileNav() {
  const path = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-gray-100 flex">
      {NAV.map(({ href, icon: Icon, label }) => {
        const active = path === href || path.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors',
              active ? 'text-brand-600' : 'text-gray-500'
            )}
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
