'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Frameworks' },
  { href: '/news', label: 'News Center' },
  { href: '/blog', label: 'Analysis' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex items-center gap-1">
      {LINKS.map(({ href, label }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`relative px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              active
                ? 'bg-white/15 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {label}
            {active && (
              <span className="absolute bottom-0.5 left-4 right-4 h-0.5 bg-[#22c55e] rounded-full" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
