const TOKEN = import.meta.env.VITE_FINNHUB_TOKEN as string;
const BASE = 'https://finnhub.io/api/v1';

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
    const res = await fetch(`${BASE}/quote?symbol=${ticker}&token=${TOKEN}`);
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

// Map commodity → Finnhub news category or related ticker for company news
const NEWS_TICKER: Record<string, string> = {
  URA: 'CCJ',
  XAU: 'NEM',
  XAG: 'PAAS',
  XPD: 'SBSW',
  XPT: 'SBSW',
  XCU: 'FCX',
  WTI: 'XOM',
};

function formatTimeAgo(ts: number): string {
  const diff = Math.floor((Date.now() / 1000 - ts) / 60);
  if (diff < 1)   return 'just now';
  if (diff < 60)  return `${diff} min ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

export async function fetchNews(commodityId: string): Promise<NewsItem[]> {
  const ticker = NEWS_TICKER[commodityId];
  if (!ticker || !TOKEN) return [];

  try {
    // Use general market news and filter, or company news for the lead ticker
    const today = new Date();
    const from = new Date(today);
    from.setDate(from.getDate() - 7);
    const fmt = (d: Date) => d.toISOString().split('T')[0];

    const res = await fetch(
      `${BASE}/company-news?symbol=${ticker}&from=${fmt(from)}&to=${fmt(today)}&token=${TOKEN}`
    );
    if (!res.ok) return [];
    const data: any[] = await res.json();

    return data.slice(0, 8).map((item, i) => ({
      id: String(item.id ?? i),
      title: item.headline,
      source: item.source,
      time: formatTimeAgo(item.datetime),
      url: item.url,
      excerpt: item.summary?.slice(0, 200) ?? '',
    }));
  } catch {
    return [];
  }
}
