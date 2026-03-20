export interface GNewsArticle {
  id: string;
  title: string;
  source: string;
  time: string;
  url: string;
  excerpt: string;
}

const QUERIES: Record<string, string> = {
  URA: 'uranium nuclear energy',
  XAU: 'gold price market',
  XAG: 'silver price market',
  XPD: 'palladium',
  XPT: 'platinum price',
  XCU: 'copper price market',
  WTI: 'oil price market',
};

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatTimeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1)    return 'just now';
  if (diff < 60)   return `${diff} min ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

const CACHE_VERSION = 'v2';

function getCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_VERSION}_${key}`);
    if (!raw) return null;
    const { date, data } = JSON.parse(raw);
    if (date !== todayStr()) return null;
    return data as T;
  } catch {
    return null;
  }
}

function setCache<T>(key: string, data: T) {
  try {
    localStorage.setItem(`${CACHE_VERSION}_${key}`, JSON.stringify({ date: todayStr(), data }));
  } catch {}
}

export async function fetchGNews(commodityId: string): Promise<GNewsArticle[]> {
  const cacheKey = `gnews_${commodityId}`;
  const cached = getCached<GNewsArticle[]>(cacheKey);
  if (cached) return cached;

  const q = QUERIES[commodityId];
  if (!q) return [];

  try {
    const res = await fetch(`/api/gnews?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (!res.ok || data.errors) {
      console.error('[GNews]', data.errors ?? data.error ?? res.status);
      return [];
    }
    const articles: GNewsArticle[] = (data.articles ?? []).map((a: any, i: number) => ({
      id: String(i),
      title: a.title,
      source: a.source?.name ?? '',
      time: formatTimeAgo(a.publishedAt),
      url: a.url,
      excerpt: a.description ?? '',
    }));
    if (articles.length > 0) setCache(cacheKey, articles);
    return articles;
  } catch (e) {
    console.error('[GNews fetch error]', e);
    return [];
  }
}

export async function fetchSummary(commodityId: string, articles: GNewsArticle[]): Promise<string | null> {
  const cacheKey = `gnews_summary_${commodityId}`;
  const cached = getCached<string>(cacheKey);
  if (cached) return cached;

  if (!articles.length) return null;

  try {
    const res = await fetch('/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commodity: commodityId,
        articles: articles.slice(0, 10),
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.summary) setCache(cacheKey, data.summary);
    return data.summary ?? null;
  } catch {
    return null;
  }
}
