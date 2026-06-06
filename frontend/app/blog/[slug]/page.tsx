'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Header from '@/components/Header';
import { api, BlogPostFullDTO } from '@/lib/api';

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  briefing:   { label: 'Daily Briefing', color: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  'deep-dive':{ label: 'Deep Dive',      color: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200' },
  roundup:    { label: 'Roundup',        color: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200' },
  analysis:   { label: 'Analysis',       color: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
};

function formatDate(isoStr: string | null): string {
  if (!isoStr) return '';
  return new Date(isoStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [post, setPost] = useState<BlogPostFullDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api.blog.get(slug)
      .then(setPost)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const catMeta = post ? (CATEGORY_META[post.category] ?? { label: post.category, color: 'bg-[#F1EFE8] text-[#888780]' }) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7]">
      {/* Header */}
      <Header />

      <main className="flex-1">
        {loading && (
          <div className="flex items-center justify-center h-64 gap-2 text-slate-500">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}

        {notFound && (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <p className="text-slate-500 font-medium">Post not found</p>
            <Link href="/blog" className="text-sm text-[#22c55e] hover:underline">← Back to Analysis</Link>
          </div>
        )}

        {post && (
          <>
            {/* Post hero */}
            <div className="bg-white border-b border-[#E8E6DF] px-6 py-10">
              <div className="max-w-3xl mx-auto">
                <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 mb-6 group">
                  <svg className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
                  Back to Analysis
                </Link>

                <div className="flex items-center gap-2 mb-4">
                  {catMeta && (
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide ${catMeta.color}`}>
                      {catMeta.label}
                    </span>
                  )}
                  {post.ai_generated && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F1EFE8] text-[#888780]">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      AI Generated
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-bold text-[#1A1A18] leading-tight mb-4">{post.title}</h1>
                <p className="text-slate-500 text-sm">{formatDate(post.published_at)}</p>

                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {post.tags.map((tag) => (
                      <span key={tag} className="text-[11px] font-medium text-[#888780] bg-[#F1EFE8] border border-[#E8E6DF] px-2.5 py-1 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Post body */}
            <div className="px-6 py-10">
              <div className="max-w-3xl mx-auto">
                <article className="prose prose-slate prose-sm sm:prose-base max-w-none
                  prose-headings:font-bold prose-headings:text-[#1A1A18] prose-headings:tracking-tight
                  prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3 prose-h2:border-b prose-h2:border-[#E8E6DF] prose-h2:pb-2
                  prose-h3:text-base prose-h3:mt-6 prose-h3:mb-2 prose-h3:text-slate-700
                  prose-p:text-slate-700 prose-p:leading-relaxed prose-p:my-3
                  prose-strong:text-[#1A1A18] prose-strong:font-semibold
                  prose-a:text-[#22c55e] prose-a:no-underline hover:prose-a:underline
                  prose-ul:my-3 prose-li:text-slate-700 prose-li:my-1
                  prose-ol:my-3
                  prose-blockquote:border-l-4 prose-blockquote:border-[#22c55e] prose-blockquote:bg-emerald-50 prose-blockquote:px-4 prose-blockquote:py-2 prose-blockquote:rounded-r-lg prose-blockquote:not-italic prose-blockquote:text-slate-700
                  prose-table:text-sm prose-th:bg-[#1A1A18] prose-th:text-white prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2
                  prose-code:text-[#16a34a] prose-code:bg-emerald-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
                ">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {post.body_md}
                  </ReactMarkdown>
                </article>

                {/* Footer */}
                <div className="mt-12 pt-6 border-t border-[#E8E6DF] flex items-center justify-between">
                  <Link
                    href="/blog"
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#1A1A18] transition-colors group"
                  >
                    <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                    </svg>
                    Back to Analysis
                  </Link>
                  <Link
                    href="/"
                    className="text-sm font-medium text-[#22c55e] hover:text-[#16a34a] transition-colors"
                  >
                    View Frameworks →
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
