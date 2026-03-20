const BASE = '/api/finnhub';

export interface StockQuote {
  ticker: string;
  name: string;
  price: number;
  change: number;     // % change
  prevClose: number;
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

