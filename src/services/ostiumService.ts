import { OSTIUM_SYMBOL } from '../lib/ostiumAbi';

const PRICE_API = 'https://metadata-backend.ostium.io/PricePublish/latest-prices';

export interface OstiumPrice {
  from: string;
  to: string;
  bid: number;
  mid: number;
  ask: number;
  isMarketOpen: boolean;
  isDayTradingClosed: boolean;
  feedId: string;
  timestamp: number;
}

let priceCache: OstiumPrice[] = [];
let lastFetch = 0;

export async function fetchAllPrices(): Promise<OstiumPrice[]> {
  const now = Date.now();
  if (now - lastFetch < 5_000 && priceCache.length > 0) return priceCache;

  try {
    const res = await fetch(PRICE_API);
    if (!res.ok) throw new Error('Price API error');
    const data: any[] = await res.json();
    priceCache = data.map(p => ({
      from: p.from,
      to: p.to,
      bid: p.bid,
      mid: p.mid,
      ask: p.ask,
      isMarketOpen: p.isMarketOpen,
      isDayTradingClosed: p.isDayTradingClosed,
      feedId: p.feed_id,
      timestamp: p.timestampSeconds * 1000,
    }));
    lastFetch = now;
    return priceCache;
  } catch {
    return priceCache;
  }
}

export async function fetchPrice(commodityId: string): Promise<OstiumPrice | null> {
  const symbol = OSTIUM_SYMBOL[commodityId] ?? commodityId;
  const prices = await fetchAllPrices();
  return prices.find(p => p.from === symbol) ?? null;
}
