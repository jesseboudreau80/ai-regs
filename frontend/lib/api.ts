// All paths are relative — browser calls Next.js proxy routes,
// which forward server-side to the internal backend on 127.0.0.1:8119.

export interface FrameworkDTO {
  id: string;
  name: string;
  jurisdiction: string;
  region: string;
  category: string;
  status: string;
  effectiveDate: string | null;
  complianceDeadline: string | null;
  appliesTo: string;
  keyRequirements: string;
  penalties: string;
  summary: string;
  sourceUrl: string;
  lastUpdated: string | null;
  tags: string[];
}

export interface NewsArticleDTO {
  id: number;
  title: string;
  url: string;
  publishedAt: string | null;
  summary: string;
  jurisdiction: string;
  source: string;
}

async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(path, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json();
}

export interface BlogPostSummaryDTO {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[] | null;
  ai_generated: boolean;
  published_at: string | null;
  related_framework_id: string | null;
}

export interface BlogPostFullDTO extends BlogPostSummaryDTO {
  body_md: string;
}

export const api = {
  frameworks: {
    list: (params?: Record<string, string>) =>
      get<FrameworkDTO[]>('/api/frameworks', params),
  },
  news: {
    list: (params?: Record<string, string>) =>
      get<NewsArticleDTO[]>('/api/news', params),
    top: () => get<NewsArticleDTO[]>('/api/news?limit=5'),
  },
  blog: {
    list: (params?: Record<string, string>) =>
      get<BlogPostSummaryDTO[]>('/api/blog', params),
    get: (slug: string) =>
      get<BlogPostFullDTO>(`/api/blog/${slug}`),
  },
};
