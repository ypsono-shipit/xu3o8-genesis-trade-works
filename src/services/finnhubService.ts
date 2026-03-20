const BASE = '/api/finnhub';

export interface StockQuote {
  ticker: string;
  name: string;
  price: number;
  change: number;     // % change
  prevClose: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  url: string;
  excerpt: string;
}

// ─── Stock quotes ─────────────────────────────────────────────────────────────

const STOCK_META: Record<string, { ticker: string; name: string }[]> = {
  URA: [
    { ticker: 'CCJ',   name: 'Cameco Corp' },
    { ticker: 'UEC',   name: 'Uranium Energy' },
    { ticker: 'OKLO',  name: 'Oklo Inc' },
    { ticker: 'SMR',   name: 'NuScale Power' },
    { ticker: 'CEG',   name: 'Constellation' },
    { ticker: 'URA',   name: 'Global X ETF' },
  ],
  XAU: [
    { ticker: 'NEM',   name: 'Newmont Corp' },
    { ticker: 'GOLD',  name: 'Barrick Gold' },
    { ticker: 'FNV',   name: 'Franco-Nevada' },
    { ticker: 'AEM',   name: 'Agnico Eagle' },
    { ticker: 'GLD',   name: 'SPDR Gold Trust' },
  ],
  XAG: [
    { ticker: 'PAAS',  name: 'Pan American' },
    { ticker: 'AG',    name: 'First Majestic' },
    { ticker: 'HL',    name: 'Hecla Mining' },
    { ticker: 'SLV',   name: 'iShares Silver' },
  ],
  XPD: [
    { ticker: 'SBSW',  name: 'Sibanye Stillwater' },
    { ticker: 'IMPUY', name: 'Impala Platinum' },
    { ticker: 'PALL',  name: 'Aberdeen Palladium' },
    { ticker: 'PPLT',  name: 'Aberdeen Platinum' },
  ],
  XPT: [
    { ticker: 'SBSW',  name: 'Sibanye Stillwater' },
    { ticker: 'IMPUY', name: 'Impala Platinum' },
    { ticker: 'PPLT',  name: 'Aberdeen Platinum' },
  ],
  XCU: [
    { ticker: 'FCX',   name: 'Freeport-McMoRan' },
    { ticker: 'SCCO',  name: 'Southern Copper' },
    { ticker: 'TECK',  name: 'Teck Resources' },
    { ticker: 'COPX',  name: 'Global X Copper' },
  ],
  WTI: [
    { ticker: 'XOM',   name: 'Exxon Mobil' },
    { ticker: 'CVX',   name: 'Chevron Corp' },
    { ticker: 'COP',   name: 'ConocoPhillips' },
    { ticker: 'OXY',   name: 'Occidental' },
    { ticker: 'USO',   name: 'US Oil Fund' },
  ],
};

async function fetchQuote(ticker: string): Promise<{ c: number; pc: number } | null> {
  try {
    const res = await fetch(`${BASE}?path=quote&symbol=${ticker}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchStocks(commodityId: string): Promise<StockQuote[]> {
  const meta = STOCK_META[commodityId] ?? [];
  const results = await Promise.all(
    meta.map(async ({ ticker, name }) => {
      const q = await fetchQuote(ticker);
      if (!q || q.c === 0) return null;
      const changePct = q.pc > 0 ? ((q.c - q.pc) / q.pc) * 100 : 0;
      return { ticker, name, price: q.c, change: changePct, prevClose: q.pc } as StockQuote;
    })
  );
  return results.filter(Boolean) as StockQuote[];
}

// ─── News ─────────────────────────────────────────────────────────────────────

// All tickers to pull news from per commodity (aggregated + deduped)
const NEWS_TICKERS: Record<string, string[]> = {
  URA: ['CCJ', 'UEC', 'OKLO', 'SMR', 'CEG', 'URA'],
  XAU: ['NEM', 'GOLD', 'FNV', 'AEM', 'GLD'],
  XAG: ['PAAS', 'AG', 'HL', 'SLV'],
  XPD: ['SBSW', 'IMPUY', 'PALL', 'PPLT'],
  XPT: ['SBSW', 'IMPUY', 'PPLT'],
  XCU: ['FCX', 'SCCO', 'TECK', 'COPX'],
  WTI: ['XOM', 'CVX', 'COP', 'OXY', 'USO'],
};

function formatTimeAgo(ts: number): string {
  const diff = Math.floor((Date.now() / 1000 - ts) / 60);
  if (diff < 1)    return 'just now';
  if (diff < 60)   return `${diff} min ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

async function fetchTickerNews(ticker: string, from: string, to: string): Promise<any[]> {
  try {
    const res = await fetch(`${BASE}?path=company-news&symbol=${ticker}&from=${from}&to=${to}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function fetchNews(commodityId: string): Promise<NewsItem[]> {
  const tickers = NEWS_TICKERS[commodityId] ?? [];
  if (tickers.length === 0) return [];

  const today = new Date();
  const from  = new Date(today);
  from.setDate(from.getDate() - 30);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  const fromStr = fmt(from);
  const toStr   = fmt(today);

  // Fetch all tickers in parallel
  const allResults = await Promise.all(tickers.map(t => fetchTickerNews(t, fromStr, toStr)));
  const combined = allResults.flat();

  // Deduplicate by headline text, sort newest first
  const seen = new Set<string>();
  const deduped = combined
    .filter(item => {
      if (!item.headline || seen.has(item.headline)) return false;
      seen.add(item.headline);
      return true;
    })
    .sort((a, b) => b.datetime - a.datetime);

  return deduped.slice(0, 12).map((item, i) => ({
    id: String(item.id ?? i),
    title: item.headline,
    source: item.source,
    time: formatTimeAgo(item.datetime),
    url: item.url,
    excerpt: item.summary?.slice(0, 200) ?? '',
  }));
}
