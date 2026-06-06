'use client';

import { useState, useEffect } from 'react';
import { FeedItem } from '@/lib/types';
import { formatDate } from '@/lib/utils';

const SOURCE_COLORS: Record<string, string> = {
  'Federal Register': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'EUR-Lex (EU AI Act)': 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  'NIST': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'FTC': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  'NCSL': 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

function sourceColor(source: string): string {
  return SOURCE_COLORS[source] ?? 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';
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
      if (!res.ok) throw new Error('Feed fetch failed');
      const data: FeedItem[] = await res.json();
      setItems(data);
      setLastFetched(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  return (
    <div
      className={`
        flex flex-col border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900
        transition-all duration-200
        ${isOpen ? 'w-80 min-w-[280px]' : 'w-10 min-w-[40px]'}
        shrink-0
      `}
    >
      {/* Toggle header */}
      <div
        className="flex items-center gap-2 px-3 py-3 border-b border-slate-200 dark:border-slate-700 cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${isOpen ? '' : 'rotate-180'}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        {isOpen && (
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
            Live Updates
          </span>
        )}
      </div>

      {isOpen && (
        <>
          {/* Refresh + status */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400">
              {lastFetched ? `Updated ${lastFetched.toLocaleTimeString()}` : 'Fetching…'}
            </span>
            <button
              onClick={fetchFeed}
              disabled={loading}
              className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
            >
              <svg
                className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>

          {/* Feed items */}
          <div className="flex-1 overflow-y-auto">
            {error && (
              <div className="px-3 py-4 text-xs text-slate-400 text-center">
                Unable to load feed. Check your connection.
              </div>
            )}
            {!error && items.length === 0 && !loading && (
              <div className="px-3 py-4 text-xs text-slate-400 text-center">No updates found.</div>
            )}
            {items.map((item, i) => (
              <div key={i} className="px-3 py-3 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${sourceColor(item.source)}`}>
                    {item.source}
                  </span>
                  <span className="text-[10px] text-slate-400">{formatDate(item.date)}</span>
                </div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-2 mb-1">
                  {item.title}
                </p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Read more →
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
