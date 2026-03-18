import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, BarChart2 } from 'lucide-react';
import { ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useCommodity } from '../context/CommodityContext';

// Mock data generator for the chart
const generateCandleData = (points: number, startPrice: number) => {
  let currentPrice = startPrice;
  return Array.from({ length: points }).map((_, i) => {
    const open = currentPrice;
    const close = currentPrice + (Math.random() - 0.48) * (startPrice * 0.02);
    const high = Math.max(open, close) + Math.random() * (startPrice * 0.01);
    const low = Math.min(open, close) - Math.random() * (startPrice * 0.01);
    currentPrice = close;
    return {
      time: new Date(Date.now() - (points - i) * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      open: Number(open.toFixed(2)),
      close: Number(close.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      // We need a single value for the YAxis domain calculation
      price: Number(close.toFixed(2)),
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
  
  const [priceData, setPriceData] = useState({
    price: activeCommodity.basePrice,
    change24h: 2.15,
    volume: 12500000,
    marketCap: 138000000,
    supply: 1600000,
  });
  
  const [chartData, setChartData] = useState(generateCandleData(24, activeCommodity.basePrice));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('24H');

  useEffect(() => {
    // Reset data when commodity changes
    setPriceData({
      price: activeCommodity.basePrice,
      change24h: (Math.random() - 0.4) * 5,
      volume: Math.floor(Math.random() * 50000000) + 10000000,
      marketCap: Math.floor(Math.random() * 500000000) + 100000000,
      supply: Math.floor(Math.random() * 5000000) + 1000000,
    });
    setChartData(generateCandleData(24, activeCommodity.basePrice));
  }, [activeCommodity.id]);

  const fetchPrice = async () => {
    setIsRefreshing(true);
    try {
      // Simulate fetch for the specific commodity
      setTimeout(() => {
        setPriceData(prev => ({
          ...prev,
          price: Number((prev.price + (Math.random() - 0.45) * (prev.price * 0.01)).toFixed(2)),
          change24h: Number((prev.change24h + (Math.random() - 0.5) * 0.2).toFixed(2)),
        }));
        setIsRefreshing(false);
      }, 500);
    } catch (e) {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchPrice, 30000);
    return () => clearInterval(interval);
  }, [activeCommodity.id]);

  const isPositive = priceData.change24h >= 0;

  return (
    <aside className="w-80 border-r border-[#222222] bg-[#141414]/90 backdrop-blur-md flex flex-col z-20 h-full">
      <div className="p-6 border-b border-[#222222]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-gray-400 font-mono text-sm flex items-center gap-2">
            <BarChart2 className="w-4 h-4" />
            {activeCommodity.symbol}
          </h2>
          <button 
            onClick={fetchPrice}
            className={`text-gray-500 hover:text-white transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
            style={{ color: isRefreshing ? activeCommodity.color : undefined }}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-end gap-3 mb-1">
          <span className="text-4xl font-mono font-bold text-white tracking-tight">
            ${priceData.price.toFixed(2)}
          </span>
          <span className={`flex items-center gap-1 font-mono text-sm mb-1 ${isPositive ? 'text-[#00ff9d]' : 'text-[#ff3333]'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(priceData.change24h).toFixed(2)}%
          </span>
        </div>
        <div className="text-xs text-gray-500 font-mono">PHYSICAL SPOT REF: ~${activeCommodity.basePrice.toFixed(2)}</div>
      </div>

      <div className="p-6 border-b border-[#222222] grid grid-cols-2 gap-4 font-mono text-sm">
        <div>
          <div className="text-gray-500 text-xs mb-1">24H VOLUME</div>
          <div className="text-white">${(priceData.volume / 1000000).toFixed(2)}M</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs mb-1">MARKET CAP</div>
          <div className="text-white">${(priceData.marketCap / 1000000).toFixed(2)}M</div>
        </div>
        <div className="col-span-2">
          <div className="text-gray-500 text-xs mb-1">CIRCULATING SUPPLY</div>
          <div className="text-white flex justify-between">
            <span>{priceData.supply.toLocaleString()} {activeCommodity.id}</span>
            <span className="text-[#ffcc00]">100% BACKED</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-4">
        <div className="flex items-center justify-between mb-4 bg-[#0a0a0a] rounded p-1">
          {['1H', '24H', '7D', '30D', '1Y'].map(tab => (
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
