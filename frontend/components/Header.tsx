'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const LINKS = [
  { href: '/',          label: 'Frameworks' },
  { href: '/news',      label: 'News Center' },
  { href: '/blog',      label: 'Analysis' },
  { href: '/assistant', label: 'Assistant' },
];

interface Props {
  rightSlot?: ReactNode;
}

export default function Header({ rightSlot }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#1A1A18] border-b border-[rgba(255,255,255,0.06)] shadow-lg">

      {/* ── Main bar ──────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-6 h-16">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 mr-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#22c55e] shadow-sm">
            <svg className="w-4 h-4 text-[#1A1A18]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight tracking-tight">
              AI Regulatory<span className="text-[#22c55e]">.</span>
            </div>
            <div className="text-[10px] text-slate-500 leading-tight tracking-widest uppercase">Tracker</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-[rgba(250,250,247,0.65)] hover:text-white hover:bg-white/10'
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

        <div className="flex-1" />

        {/* Right slot — desktop only */}
        {rightSlot && (
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
            {rightSlot}
          </div>
        )}

        {/* Hamburger — mobile only */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="md:hidden flex flex-col justify-center items-center w-9 h-9 rounded-lg hover:bg-white/10 transition-colors gap-[5px]"
        >
          <span className={`block w-5 h-0.5 bg-white rounded-full transition-all duration-200 origin-center ${open ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white rounded-full transition-all duration-200 ${open ? 'opacity-0 scale-x-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white rounded-full transition-all duration-200 origin-center ${open ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </div>

      {/* ── Mobile dropdown ───────────────────────────────────────────────── */}
      {open && (
        <div className="md:hidden border-t border-[rgba(255,255,255,0.06)] bg-[#1A1A18] px-4 py-3 flex flex-col gap-1">
          {LINKS.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-[rgba(250,250,247,0.65)] hover:text-white hover:bg-white/10'
                }`}
              >
                {label}
                {active && <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full" />}
              </Link>
            );
          })}

          {rightSlot && (
            <div className="mt-3 pt-3 border-t border-[rgba(255,255,255,0.06)] flex items-center gap-2">
              {rightSlot}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
