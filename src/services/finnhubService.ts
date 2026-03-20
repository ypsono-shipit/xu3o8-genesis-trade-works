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
    { ticker: 'NXE',   name: 'NexGen Energy' },
    { ticker: 'DNN',   name: 'Denison Mines' },
    { ticker: 'UEC',   name: 'Uranium Energy' },
    { ticker: 'UUUU',  name: 'Energy Fuels' },
    { ticker: 'URG',   name: 'Ur-Energy' },
    { ticker: 'BWXT',  name: 'BWX Technologies' },
    { ticker: 'LEU',   name: 'Centrus Energy' },
    { ticker: 'OKLO',  name: 'Oklo Inc' },
    { ticker: 'SMR',   name: 'NuScale Power' },
    { ticker: 'NNE',   name: 'Nano Nuclear Energy' },
    { ticker: 'UROY',  name: 'Uranium Royalty Corp' },
    { ticker: 'CEG',   name: 'Constellation Energy' },
    { ticker: 'VST',   name: 'Vistra Corp' },
    { ticker: 'URA',   name: 'Global X Uranium ETF' },
    { ticker: 'URNM',  name: 'Sprott Uranium Miners' },
  ],
  XAU: [
    { ticker: 'NEM',   name: 'Newmont Corp' },
    { ticker: 'GOLD',  name: 'Barrick Gold' },
    { ticker: 'AEM',   name: 'Agnico Eagle' },
    { ticker: 'FNV',   name: 'Franco-Nevada' },
    { ticker: 'WPM',   name: 'Wheaton Precious Metals' },
    { ticker: 'RGLD',  name: 'Royal Gold' },
    { ticker: 'KGC',   name: 'Kinross Gold' },
    { ticker: 'AU',    name: 'AngloGold Ashanti' },
    { ticker: 'AGI',   name: 'Alamos Gold' },
    { ticker: 'IAG',   name: 'IAMGOLD' },
    { ticker: 'GLD',   name: 'SPDR Gold Trust' },
    { ticker: 'GDX',   name: 'VanEck Gold Miners' },
    { ticker: 'GDXJ',  name: 'VanEck Junior Miners' },
  ],
  XAG: [
    { ticker: 'PAAS',  name: 'Pan American Silver' },
    { ticker: 'AG',    name: 'First Majestic Silver' },
    { ticker: 'HL',    name: 'Hecla Mining' },
    { ticker: 'CDE',   name: 'Coeur Mining' },
    { ticker: 'MAG',   name: 'MAG Silver' },
    { ticker: 'WPM',   name: 'Wheaton Precious Metals' },
    { ticker: 'SILV',  name: 'SilverCrest Metals' },
    { ticker: 'SLV',   name: 'iShares Silver Trust' },
    { ticker: 'PSLV',  name: 'Sprott Physical Silver' },
  ],
  XPD: [
    { ticker: 'SBSW',  name: 'Sibanye Stillwater' },
    { ticker: 'IMPUY', name: 'Impala Platinum' },
    { ticker: 'ANGPY', name: 'Anglo American Platinum' },
    { ticker: 'NMPMY', name: 'Northam Platinum' },
    { ticker: 'PALL',  name: 'Aberdeen Palladium ETF' },
    { ticker: 'PPLT',  name: 'Aberdeen Platinum ETF' },
  ],
  XPT: [
    { ticker: 'SBSW',  name: 'Sibanye Stillwater' },
    { ticker: 'IMPUY', name: 'Impala Platinum' },
    { ticker: 'ANGPY', name: 'Anglo American Platinum' },
    { ticker: 'NMPMY', name: 'Northam Platinum' },
    { ticker: 'PPLT',  name: 'Aberdeen Platinum ETF' },
  ],
  XCU: [
    { ticker: 'FCX',   name: 'Freeport-McMoRan' },
    { ticker: 'SCCO',  name: 'Southern Copper' },
    { ticker: 'TECK',  name: 'Teck Resources' },
    { ticker: 'HBM',   name: 'Hudbay Minerals' },
    { ticker: 'ERO',   name: 'Ero Copper' },
    { ticker: 'COPX',  name: 'Global X Copper ETF' },
    { ticker: 'CPER',  name: 'US Copper Index Fund' },
  ],
  WTI: [
    { ticker: 'XOM',   name: 'Exxon Mobil' },
    { ticker: 'CVX',   name: 'Chevron Corp' },
    { ticker: 'COP',   name: 'ConocoPhillips' },
    { ticker: 'EOG',   name: 'EOG Resources' },
    { ticker: 'OXY',   name: 'Occidental Petroleum' },
    { ticker: 'DVN',   name: 'Devon Energy' },
    { ticker: 'FANG',  name: 'Diamondback Energy' },
    { ticker: 'MRO',   name: 'Marathon Oil' },
    { ticker: 'HAL',   name: 'Halliburton' },
    { ticker: 'SLB',   name: 'SLB (Schlumberger)' },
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

