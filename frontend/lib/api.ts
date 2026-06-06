const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8119';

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
  const url = new URL(`${BASE}${path}`);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json();
}

export const api = {
  frameworks: {
    list: (params?: Record<string, string>) =>
      get<FrameworkDTO[]>('/api/v1/frameworks', params),
    get: (id: string) => get<FrameworkDTO>(`/api/v1/frameworks/${id}`),
  },
  news: {
    list: (params?: Record<string, string>) =>
      get<NewsArticleDTO[]>('/api/v1/news', params),
    top: () => get<NewsArticleDTO[]>('/api/v1/news/top'),
  },
};
