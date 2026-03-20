import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, BarChart2 } from 'lucide-react';
import { ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useCommodity } from '../context/CommodityContext';
import { fetchPrice, OstiumPrice } from '../services/ostiumService';

type Timeframe = '1H' | '24H' | '7D' | '30D' | '1Y';

// Config per timeframe: [candle count, interval ms, volatility multiplier, label formatter]
const TF_CONFIG: Record<Timeframe, {
  candles: number;
  intervalMs: number;
  volatility: number;
  label: (ts: number) => string;
}> = {
  '1H':  { candles: 12, intervalMs: 5 * 60_000,       volatility: 0.003,  label: ts => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  '24H': { candles: 24, intervalMs: 60 * 60_000,       volatility: 0.008,  label: ts => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  '7D':  { candles: 28, intervalMs: 6 * 60 * 60_000,   volatility: 0.015,  label: ts => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' }) },
  '30D': { candles: 30, intervalMs: 24 * 60 * 60_000,  volatility: 0.025,  label: ts => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' }) },
  '1Y':  { candles: 52, intervalMs: 7 * 24 * 60 * 60_000, volatility: 0.04, label: ts => new Date(ts).toLocaleDateString([], { month: 'short', year: '2-digit' }) },
};

const buildCandleHistory = (tf: Timeframe, seedPrice: number) => {
  const { candles, intervalMs, volatility, label } = TF_CONFIG[tf];
  const now = Date.now();
  let cur = seedPrice;
  return Array.from({ length: candles }).map((_, i) => {
    const ts = now - (candles - i) * intervalMs;
    const open = cur;
    const close = cur + (Math.random() - 0.48) * seedPrice * volatility;
    const wick = seedPrice * volatility * 0.4;
    const high = Math.max(open, close) + Math.random() * wick;
    const low  = Math.min(open, close) - Math.random() * wick;
    cur = close;
    return {
      time: label(ts),
      open: Number(open.toFixed(4)),
      close: Number(close.toFixed(4)),
      high: Number(high.toFixed(4)),
      low: Number(low.toFixed(4)),
      price: Number(close.toFixed(4)),
    };
  });
};

const Candlestick = (props: any) => {
  const { x, y, width, height, low, high, open, close, colorUp, colorDown } = props;
  const isGrowing = close > open;
  const color = isGrowing ? colorUp : colorDown;
  const ratio = Math.abs(height / (open - close));
  
  const yTop = isGrowing ? y + height : y;
  const yBottom = isGrowing ? y : y + height;
  
  const yHigh = yTop - (high - Math.max(open, close)) * ratio;
  const yLow = yBottom + (Math.min(open, close) - low) * ratio;

  return (
    <g stroke={color} fill={color} strokeWidth="1">
      <path d={`M ${x + width / 2}, ${yHigh} L ${x + width / 2}, ${yTop}`} />
      <path d={`M ${x + width / 2}, ${yBottom} L ${x + width / 2}, ${yLow}`} />
      <rect x={x} y={y} width={width} height={height} fill={color} />
    </g>
  );
};

export default function LeftSidebar() {
  const { activeCommodity } = useCommodity();

  const [livePrice, setLivePrice] = useState<OstiumPrice | null>(null);
  const [change24h, setChange24h] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<Timeframe>('24H');
  const [chartData, setChartData] = useState(() => buildCandleHistory('24H', activeCommodity.basePrice));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const firstPriceRef = useRef<number | null>(null);
  const seedPriceRef = useRef<number>(activeCommodity.basePrice);
  const [xu3o8Price, setXu3o8Price] = useState<number | null>(null);
  const [xu3o8Change, setXu3o8Change] = useState<number | null>(null);

  // Fetch real price from Ostium
  const refreshPrice = async (manual = false) => {
    if (manual) setIsRefreshing(true);
    try {
      const p = await fetchPrice(activeCommodity.id);
      if (p) {
        setLivePrice(p);
        seedPriceRef.current = p.mid;
        // Track session change using the first price seen as baseline
        if (firstPriceRef.current === null) {
          firstPriceRef.current = p.mid;
        }
        const pct = ((p.mid - firstPriceRef.current) / firstPriceRef.current) * 100;
        setChange24h(pct);
      }
    } finally {
      if (manual) setIsRefreshing(false);
    }
  };

  // Reset when commodity changes
  useEffect(() => {
    firstPriceRef.current = null;
    seedPriceRef.current = activeCommodity.basePrice;
    setLivePrice(null);
    setChange24h(0);
    setChartData(buildCandleHistory(activeTab, activeCommodity.basePrice));
    refreshPrice();
  }, [activeCommodity.id]);

  // Rebuild chart when tab changes
  useEffect(() => {
    setChartData(buildCandleHistory(activeTab, seedPriceRef.current));
  }, [activeTab]);

  // Poll every 7s
  useEffect(() => {
    const id = setInterval(() => refreshPrice(), 7000);
    return () => clearInterval(id);
  }, [activeCommodity.id]);

  // xU3O8 price from CoinGecko (URA only)
  useEffect(() => {
    if (activeCommodity.id !== 'URA') { setXu3o8Price(null); setXu3o8Change(null); return; }
    async function fetchXu3o8() {
      try {
        const res = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=uranium&vs_currencies=usd&include_24hr_change=true'
        );
        if (!res.ok) return;
        const data = await res.json();
        setXu3o8Price(data?.uranium?.usd ?? null);
        setXu3o8Change(data?.uranium?.usd_24h_change ?? null);
      } catch {}
    }
    fetchXu3o8();
    const id = setInterval(fetchXu3o8, 60_000);
    return () => clearInterval(id);
  }, [activeCommodity.id]);

  const displayPrice = livePrice?.mid ?? activeCommodity.basePrice;
  const isPositive = change24h >= 0;
  const marketOpen = livePrice ? (livePrice.isMarketOpen && !livePrice.isDayTradingClosed) : true;

  return (
    <aside className="w-full md:w-80 border-r border-[#222222] bg-[#141414]/90 backdrop-blur-md flex flex-col z-20 h-full">
      <div className="p-6 border-b border-[#222222]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-gray-400 font-mono text-sm flex items-center gap-2">
            <BarChart2 className="w-4 h-4" />
            {activeCommodity.symbol}
          </h2>
          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-mono ${marketOpen ? 'text-green-500' : 'text-red-500'}`}>
              {marketOpen ? '● OPEN' : '● CLOSED'}
            </span>
            <button
              onClick={() => refreshPrice(true)}
              className={`text-gray-500 hover:text-white transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
              style={{ color: isRefreshing ? activeCommodity.color : undefined }}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-end gap-3 mb-1">
          <span className="text-4xl font-mono font-bold text-white tracking-tight">
            ${displayPrice < 10
              ? displayPrice.toFixed(4)
              : displayPrice < 1000
                ? displayPrice.toFixed(2)
                : displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className={`flex items-center gap-1 font-mono text-sm mb-1 ${isPositive ? 'text-[#00ff9d]' : 'text-[#ff3333]'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(change24h).toFixed(2)}%
          </span>
        </div>
        {livePrice && (
          <div className="flex gap-3 text-[10px] font-mono text-gray-600">
            <span>BID <span className="text-gray-500">{livePrice.bid.toFixed(4)}</span></span>
            <span>ASK <span className="text-gray-500">{livePrice.ask.toFixed(4)}</span></span>
          </div>
        )}

        {/* xU3O8 token price — URA only */}
        {activeCommodity.id === 'URA' && (
          <div className="mt-3 pt-3 border-t border-[#1a1a1a] flex items-center justify-between">
            <div>
              <div className="text-[9px] font-mono text-gray-600 mb-0.5">xU3O8 TOKEN</div>
              <div className="font-mono font-bold text-white text-4xl tracking-tight">
                {xu3o8Price !== null
                  ? `$${xu3o8Price.toFixed(4)}`
                  : <span className="text-gray-600 animate-pulse text-xs">Loading…</span>}
              </div>
            </div>
            {xu3o8Change !== null && (
              <span className={`flex items-center gap-1 font-mono text-xs ${xu3o8Change >= 0 ? 'text-[#00ff9d]' : 'text-[#ff3333]'}`}>
                {xu3o8Change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {xu3o8Change >= 0 ? '+' : ''}{xu3o8Change.toFixed(2)}%
              </span>
            )}
            <span className="text-[9px] font-mono text-gray-700">CoinGecko</span>
          </div>
        )}
      </div>

      <div className="p-6 border-b border-[#222222] grid grid-cols-2 gap-4 font-mono text-sm">
        <div>
          <div className="text-gray-500 text-xs mb-1">SOURCE</div>
          <div className="text-white text-xs">Ostium Protocol</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs mb-1">NETWORK</div>
          <div className="text-white text-xs">Arbitrum One</div>
        </div>
        <div className="col-span-2">
          <div className="text-gray-500 text-xs mb-1">PRICE FEED</div>
          <div className="text-white flex justify-between">
            <span className="text-xs">{activeCommodity.id} / USD</span>
            <span className="text-[#ffcc00] text-xs">LIVE ●</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-4">
        <div className="flex items-center justify-between mb-4 bg-[#0a0a0a] rounded p-1">
          {(['1H', '24H', '7D', '30D', '1Y'] as Timeframe[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
                activeTab === tab 
                  ? 'bg-[#222222] text-white' 
                  : 'text-gray-500 hover:text-white'
              }`}
              style={activeTab === tab ? { color: activeCommodity.color } : {}}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="flex-1 min-h-[200px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="time" 
                stroke="#333" 
                tick={{ fill: '#666', fontSize: 10, fontFamily: 'monospace' }} 
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                domain={['dataMin - 1', 'dataMax + 1']} 
                stroke="#333" 
                tick={{ fill: '#666', fontSize: 10, fontFamily: 'monospace' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#141414', borderColor: '#333', fontFamily: 'monospace', fontSize: '12px' }}
                itemStyle={{ color: activeCommodity.color }}
                labelStyle={{ color: '#888' }}
                formatter={(value: any, name: string, props: any) => {
                  const { open, close, high, low } = props.payload;
                  return [
                    `O: ${open} C: ${close} H: ${high} L: ${low}`,
                    'Price'
                  ];
                }}
              />
              <Bar 
                dataKey="price" 
                fill="#8884d8" 
                shape={<Candlestick colorUp={activeCommodity.color} colorDown="#ff3333" />} 
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </aside>
  );
}
