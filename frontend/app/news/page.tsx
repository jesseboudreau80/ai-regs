'use client';

import { useState, useEffect, useMemo } from 'react';
import Nav from '@/components/Nav';
import { api, NewsArticleDTO } from '@/lib/api';

function timeAgo(isoStr: string | null): string {
  if (!isoStr) return 'Unknown date';
  const d = new Date(isoStr);
  const diff = Date.now() - d.getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

const SOURCE_COLORS: Record<string, string> = {
  'Federal Register': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  'EUR-Lex': 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  'NIST': 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  'FTC': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  'NCSL': 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
};

function TopDevelopments({ articles }: { articles: NewsArticleDTO[] }) {
  const top = articles.slice(0, 5);
  if (!top.length) return null;
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">
        Top Developments
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {top.map((article) => (
          <a
            key={article.id}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${SOURCE_COLORS[article.source] ?? 'bg-slate-100 text-slate-700'}`}>
                {article.source}
              </span>
              <span className="text-xs text-slate-400">{timeAgo(article.publishedAt)}</span>
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-3 group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {article.title}
            </p>
          </a>
        ))}
      </div>
    </div>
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

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (sourceFilter && a.source !== sourceFilter) return false;
      if (jurisdictionFilter && a.jurisdiction !== jurisdictionFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
      }
      return true;
    });
  }, [articles, search, sourceFilter, jurisdictionFilter]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-3 px-4 sm:px-6 h-14">
          <div className="flex items-center gap-2 mr-auto">
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-base tracking-tight">
              AI Regulatory Tracker
            </span>
          </div>
          <Nav />
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl mx-auto w-full">
        {loading && (
          <div className="flex items-center justify-center h-48 text-slate-500">
            <svg className="animate-spin w-6 h-6 mr-2" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Loading news…
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <TopDevelopments articles={filtered} />

            {/* Filter bar */}
            <div className="sticky top-[57px] z-10 bg-slate-50 dark:bg-slate-950 py-2 mb-4 flex flex-wrap gap-2 items-center">
              <input
                type="search"
                placeholder="Search headlines…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-3 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
              />
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-3 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Sources</option>
                {sources.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select
                value={jurisdictionFilter}
                onChange={(e) => setJurisdictionFilter(e.target.value)}
                className="px-3 py-1.5 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Jurisdictions</option>
                {jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
              <span className="text-xs text-slate-500 ml-auto">{filtered.length} articles</span>
            </div>

            {/* Article list */}
            <div className="space-y-2">
              {filtered.map((article) => (
                <a
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${SOURCE_COLORS[article.source] ?? 'bg-slate-100 text-slate-700'}`}>
                          {article.source}
                        </span>
                        {article.jurisdiction && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {article.jurisdiction}
                          </span>
                        )}
                        <span className="text-xs text-slate-400 ml-auto">
                          {timeAgo(article.publishedAt)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 mb-1">
                        {article.title}
                      </p>
                      {article.summary && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {article.summary}
                        </p>
                      )}
                    </div>
                    <svg className="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>
              ))}

              {filtered.length === 0 && (
                <div className="text-center py-16 text-slate-500 dark:text-slate-400">
                  No articles match your filters.
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
