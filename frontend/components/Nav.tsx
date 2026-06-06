'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Frameworks' },
  { href: '/news', label: 'News Center' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 items-center">
      {LINKS.map(({ href, label }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              active
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
