'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from '@/components/Header';
import { api, NewsArticleDTO } from '@/lib/api';

function timeAgo(isoStr: string | null): string {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  const diff = Date.now() - d.getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const SOURCE_BADGE: Record<string, string> = {
  'Federal Register': 'bg-emerald-50  text-emerald-700 ring-1 ring-emerald-200',
  'EUR-Lex':          'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  'NIST':             'bg-teal-50   text-teal-700   ring-1 ring-teal-200',
  'FTC':              'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  'NCSL':             'bg-[#F1EFE8] text-[#888780]  ring-1 ring-[#E8E6DF]',
};

function TopDevelopments({ articles }: { articles: NewsArticleDTO[] }) {
  const top = articles.slice(0, 5);
  if (!top.length) return null;
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-4 bg-[#22c55e] rounded-full" />
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Top Developments</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {top.map((article) => (
          <a
            key={article.id}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col p-4 bg-white rounded-xl border border-slate-200 hover:border-[#22c55e]/40 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${SOURCE_BADGE[article.source] ?? 'bg-[#F1EFE8] text-[#888780]'}`}>
                {article.source}
              </span>
              <span className="text-[10px] text-slate-400">{timeAgo(article.publishedAt)}</span>
            </div>
            <p className="flex-1 text-sm font-semibold text-slate-800 group-hover:text-[#22c55e] leading-snug line-clamp-3 transition-colors">
              {article.title}
            </p>
            <div className="flex items-center gap-1 mt-3 text-[11px] font-medium text-[#22c55e]">
              Read more
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('');

  useEffect(() => {
    api.news.list({ limit: '200' })
      .then(setArticles)
      .catch(() => setError('Failed to load news. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  const sources = useMemo(() => [...new Set(articles.map((a) => a.source))].sort(), [articles]);
  const jurisdictions = useMemo(() => [...new Set(articles.map((a) => a.jurisdiction).filter(Boolean))].sort(), [articles]);

  const filtered = useMemo(() => articles.filter((a) => {
    if (sourceFilter && a.source !== sourceFilter) return false;
    if (jurisdictionFilter && a.jurisdiction !== jurisdictionFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    }
    return true;
  }), [articles, search, sourceFilter, jurisdictionFilter]);

  const hasFilters = !!search || !!sourceFilter || !!jurisdictionFilter;

  const clearFilters = () => {
    setSearch('');
    setSourceFilter('');
    setJurisdictionFilter('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7]">

      {/* Header */}
      <Header rightSlot={
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <span>News Center</span>
        </>
      } />

      {/* Content */}
      <main className="flex-1 px-6 py-6 max-w-7xl mx-auto w-full">

        {loading && (
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-3 text-slate-500">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-sm font-medium">Loading news…</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <TopDevelopments articles={filtered} />

            {/* Filter bar */}
            <div className="sticky top-[65px] z-10 -mx-6 px-6 py-3 bg-[#FAFAF7]/95 backdrop-blur border-b border-[#E8E6DF] flex flex-wrap items-center gap-2 mb-4">
              <div className="flex items-center gap-2 font-medium text-xs text-slate-500 mr-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filter
              </div>

              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  placeholder="Search headlines…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22c55e] focus:border-transparent shadow-sm w-52"
                />
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22c55e] shadow-sm appearance-none pr-7 cursor-pointer"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', backgroundSize: '14px' }}
              >
                <option value="">All Sources</option>
                {sources.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>

              <select
                value={jurisdictionFilter}
                onChange={(e) => setJurisdictionFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22c55e] shadow-sm appearance-none pr-7 cursor-pointer"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', backgroundSize: '14px' }}
              >
                <option value="">All Jurisdictions</option>
                {jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 rounded-lg hover:bg-[#E8E6DF] transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear
                </button>
              )}

              <span className="ml-auto text-xs font-medium text-slate-500">
                {filtered.length} article{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Article list */}
            <div className="space-y-2">
              {filtered.map((article) => (
                <a
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 p-4 bg-white rounded-xl border border-[#E8E6DF] hover:border-[#22c55e]/40 hover:shadow-md transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${SOURCE_BADGE[article.source] ?? 'bg-[#F1EFE8] text-[#888780]'}`}>
                        {article.source}
                      </span>
                      {article.jurisdiction && (
                        <span className="text-[11px] text-slate-400 font-medium">{article.jurisdiction}</span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-[#22c55e] mb-1.5 leading-snug transition-colors">
                      {article.title}
                    </p>
                    {article.summary && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-2 pt-0.5">
                    <span className="text-xs text-slate-400 font-medium whitespace-nowrap">{timeAgo(article.publishedAt)}</span>
                    <svg className="w-4 h-4 text-slate-300 group-hover:text-[#22c55e] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>
              ))}

              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <svg className="w-10 h-10 text-slate-200 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                  <p className="text-slate-400 text-sm font-medium">No articles match your filters.</p>
                  {hasFilters && (
                    <button onClick={clearFilters} className="mt-2 text-xs text-[#22c55e] hover:underline">Clear filters</button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
