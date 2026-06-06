import Parser from 'rss-parser';
import { FeedItem } from './types';

const parser = new Parser({ timeout: 8000 });

interface FeedSource {
  url: string;
  source: string;
  jurisdiction: string;
  filter?: (title: string, content: string) => boolean;
}

const FEEDS: FeedSource[] = [
  {
    url: 'https://www.federalregister.gov/api/v1/articles.json?conditions[agency_ids][]=576&conditions[term]=artificial+intelligence',
    source: 'Federal Register',
    jurisdiction: 'US Federal',
  },
  {
    url: 'https://eur-lex.europa.eu/legal-content/EN/rss/?uri=CELEX:32024R1689',
    source: 'EUR-Lex (EU AI Act)',
    jurisdiction: 'EU',
  },
  {
    url: 'https://www.nist.gov/news-events/news/rss.xml',
    source: 'NIST',
    jurisdiction: 'US Federal',
    filter: (title, content) =>
      /artificial intelligence|machine learning|\bAI\b/i.test(title + content),
  },
  {
    url: 'https://www.ftc.gov/feeds/press-release-rss.xml',
    source: 'FTC',
    jurisdiction: 'US Federal',
    filter: (title, content) => /\bAI\b|algorithm|artificial intelligence/i.test(title + content),
  },
  {
    url: 'https://www.ncsl.org/rss/technology.rss',
    source: 'NCSL',
    jurisdiction: 'US State',
    filter: (title, content) => /artificial intelligence|\bAI\b/i.test(title + content),
  },
];

async function fetchFeed(feed: FeedSource): Promise<FeedItem[]> {
  try {
    const parsed = await parser.parseURL(feed.url);
    return (parsed.items ?? [])
      .filter((item) => {
        if (!feed.filter) return true;
        const text = `${item.title ?? ''} ${item.contentSnippet ?? ''} ${item.content ?? ''}`;
        return feed.filter(item.title ?? '', text);
      })
      .map((item) => ({
        title: item.title ?? 'Untitled',
        source: feed.source,
        date: item.pubDate ?? item.isoDate ?? new Date().toISOString(),
        url: item.link ?? '#',
        summary: item.contentSnippet ?? item.content ?? '',
        jurisdiction: feed.jurisdiction,
      }));
  } catch {
    return [];
  }
}

export async function fetchAllFeeds(): Promise<FeedItem[]> {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  const items: FeedItem[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      items.push(...result.value);
    }
  }
  return items
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);
}
