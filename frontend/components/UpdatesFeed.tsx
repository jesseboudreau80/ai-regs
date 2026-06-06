'use client';

import { useState, useEffect } from 'react';
import { FeedItem } from '@/lib/types';

const SOURCE_BADGE: Record<string, string> = {
  'Federal Register':  'bg-blue-50   text-blue-700   ring-1 ring-blue-200',
  'EUR-Lex (EU AI Act)':'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  'NIST':              'bg-teal-50   text-teal-700   ring-1 ring-teal-200',
  'FTC':               'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  'NCSL':              'bg-slate-100 text-slate-600  ring-1 ring-slate-200',
};

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function sourceColor(source: string): string {
  return SOURCE_BADGE[source] ?? 'bg-slate-100 text-slate-600 ring-1 ring-slate-200';
}

interface Props {
  defaultOpen?: boolean;
}

export default function UpdatesFeed({ defaultOpen = true }: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);
  const [error, setError] = useState(false);

  const fetchFeed = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/updates', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      const data: FeedItem[] = await res.json();
      setItems(data);
      setLastFetched(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeed(); }, []);

  return (
    <div className={`
      flex flex-col bg-white border-l border-slate-200 shrink-0
      transition-all duration-200
      ${isOpen ? 'w-80' : 'w-12'}
    `}>
      {/* Header */}
      <div
        className="flex items-center gap-2.5 px-3 h-[53px] border-b border-slate-200 cursor-pointer select-none hover:bg-slate-50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        {isOpen && (
          <>
            <span className="text-sm font-semibold text-slate-700">Live Updates</span>
            {!loading && items.length > 0 && (
              <span className="ml-auto flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-[10px] font-bold text-white">
                {items.length > 9 ? '9+' : items.length}
              </span>
            )}
          </>
        )}
      </div>

      {isOpen && (
        <>
          {/* Subheader */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 bg-slate-50">
            <span className="text-[11px] text-slate-400">
              {lastFetched ? `${timeAgo(lastFetched.toISOString())}` : 'Loading…'}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); fetchFeed(); }}
              disabled={loading}
              className="flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 disabled:opacity-40 transition-colors"
            >
              <svg className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto">
            {error && (
              <div className="px-4 py-6 text-center">
                <p className="text-xs text-slate-400">Unable to load feed.</p>
                <button onClick={fetchFeed} className="mt-1 text-xs text-blue-500 hover:underline">Retry</button>
              </div>
            )}
            {!error && items.length === 0 && !loading && (
              <div className="px-4 py-8 text-center text-xs text-slate-400">No updates found.</div>
            )}
            {items.map((item, i) => (
              <a
                key={i}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${sourceColor(item.source)}`}>
                    {item.source}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">{timeAgo(item.date)}</span>
                </div>
                <p className="text-xs font-medium text-slate-700 group-hover:text-blue-600 leading-snug line-clamp-2 transition-colors">
                  {item.title}
                </p>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
