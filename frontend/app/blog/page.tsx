'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { api, BlogPostSummaryDTO } from '@/lib/api';

function timeAgo(isoStr: string | null): string {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const diff = Date.now() - d.getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const CATEGORY_META: Record<string, { label: string; color: string; desc: string }> = {
  briefing:   { label: 'Briefing',   color: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', desc: 'Daily regulatory round-ups' },
  'deep-dive':{ label: 'Deep Dive',  color: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200', desc: 'Framework-specific analysis' },
  roundup:    { label: 'Roundup',    color: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200',    desc: 'Jurisdiction overviews' },
  analysis:   { label: 'Analysis',   color: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', desc: 'Expert commentary' },
};

function CategoryBadge({ category }: { category: string }) {
  const meta = CATEGORY_META[category] ?? { label: category, color: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200' };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${meta.color}`}>
      {meta.label}
    </span>
  );
}

function FeaturedPost({ post }: { post: BlogPostSummaryDTO }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="bg-[#1A1A18] rounded-2xl p-8 hover:bg-[#242422] transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <CategoryBadge category={post.category} />
          {post.ai_generated && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-slate-400">
              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              AI Generated
            </span>
          )}
          <span className="text-xs text-slate-500 ml-auto">{timeAgo(post.published_at)}</span>
        </div>
        <h2 className="text-2xl font-bold text-white group-hover:text-[#22c55e] transition-colors leading-snug mb-3">
          {post.title}
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 mb-4">{post.excerpt}</p>
        <div className="flex items-center gap-1.5 text-sm font-semibold text-[#22c55e] group-hover:text-emerald-300">
          Read full analysis
          <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogPostSummaryDTO }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block bg-white rounded-xl border border-[#E8E6DF] hover:border-[#22c55e]/40 hover:shadow-md transition-all p-5">
      <div className="flex items-center gap-2 mb-3">
        <CategoryBadge category={post.category} />
        {post.ai_generated && (
          <span className="text-[10px] text-slate-400 font-medium">AI</span>
        )}
        <span className="text-xs text-slate-400 ml-auto">{timeAgo(post.published_at)}</span>
      </div>
      <h3 className="font-bold text-slate-900 group-hover:text-[#22c55e] leading-snug mb-2 transition-colors line-clamp-2">
        {post.title}
      </h3>
      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{post.excerpt}</p>
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-slate-100">
          {post.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}

const CATEGORIES = ['briefing', 'deep-dive', 'roundup', 'analysis'] as const;

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('');

  useEffect(() => {
    api.blog.list({ limit: '50' })
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() =>
    activeCategory ? posts.filter((p) => p.category === activeCategory) : posts,
    [posts, activeCategory]
  );

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7]">
      {/* Header */}
      <Header rightSlot={<span className="text-xs text-slate-500">Analysis & Intelligence</span>} />

      <main className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Regulatory Analysis</h1>
          <p className="text-sm text-slate-500">AI-generated briefings, framework deep-dives, and jurisdiction roundups — published 3× daily.</p>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveCategory('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              !activeCategory ? 'bg-[#1A1A18] text-white' : 'bg-white text-slate-600 border border-[#E8E6DF] hover:border-[#22c55e]/40'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat === activeCategory ? '' : cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeCategory === cat ? 'bg-[#1A1A18] text-white' : 'bg-white text-slate-600 border border-[#E8E6DF] hover:border-[#22c55e]/40'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-400">{filtered.length} post{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {loading && (
          <div className="flex items-center justify-center h-48 gap-2 text-slate-500">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-sm">Loading analysis…</span>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-200 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <p className="text-slate-500 font-medium mb-1">No posts published yet</p>
            <p className="text-xs text-slate-400">The content agent publishes 3× daily — check back soon.</p>
          </div>
        )}

        {!loading && featured && (
          <div className="space-y-6">
            <FeaturedPost post={featured} />
            {rest.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rest.map((post) => <PostCard key={post.id} post={post} />)}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
