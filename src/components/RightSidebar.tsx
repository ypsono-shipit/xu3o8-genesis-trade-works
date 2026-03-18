import { useEffect, useState } from 'react';
import { Newspaper, ExternalLink, TrendingUp, TrendingDown, Activity, Factory, FileText, Database, RefreshCw, Globe, Zap, ShieldAlert, BarChart3, Truck } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';

interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  url: string;
  excerpt: string;
}

const generateMockNews = (commodityName: string): NewsItem[] => [
  {
    id: '1',
    title: `Global ${commodityName} supply chain faces new constraints amid geopolitical tensions`,
    source: 'Commodity Insider',
    time: '10 mins ago',
    url: '#',
    excerpt: `Major producers of ${commodityName} have announced potential revisions to their 2026 production guidance due to ongoing logistical challenges.`
  },
  {
    id: '2',
    title: `${commodityName} trading volume surges as institutional interest grows`,
    source: 'Market Watch',
    time: '1 hour ago',
    url: '#',
    excerpt: `Trading volume for ${commodityName} surged 400% today as institutional investors seek safe haven and industrial assets.`
  },
  {
    id: '3',
    title: `New technological advancements increase long-term ${commodityName} demand`,
    source: 'Tech & Energy',
    time: '3 hours ago',
    url: '#',
    excerpt: `Recent breakthroughs in industrial applications signal strong future demand for ${commodityName} globally.`
  },
  {
    id: '4',
    title: `Major mine restart approval signals shift in ${commodityName} policy`,
    source: 'Mining.com',
    time: '5 hours ago',
    url: '#',
    excerpt: `Government regulators have greenlit the restart of a major ${commodityName} project, citing global resource security needs.`
  },
  {
    id: '5',
    title: `AI Data Centers drive unprecedented energy and material renaissance`,
    source: 'Tech & Energy',
    time: '12 hours ago',
    url: '#',
    excerpt: `Major tech firms are increasingly looking to secure long-term contracts for critical materials like ${commodityName} to fuel massive infrastructure demands.`
  }
];

const getMockStocks = (commodityId: string) => {
  switch (commodityId) {
    case 'URA':
      return [
        { ticker: 'CCJ', name: 'Cameco Corp', price: 45.20, change: 1.25 },
        { ticker: 'UEC', name: 'Uranium Energy', price: 6.10, change: -0.45 },
        { ticker: 'OKLO', name: 'Oklo Inc', price: 12.30, change: 5.40 },
        { ticker: 'SMR', name: 'NuScale Power', price: 14.80, change: 2.10 },
        { ticker: 'CEG', name: 'Constellation', price: 115.40, change: 0.80 },
        { ticker: 'URA', name: 'Global X ETF', price: 28.50, change: 1.10 },
      ];
    case 'XAU':
      return [
        { ticker: 'NEM', name: 'Newmont Corp', price: 38.50, change: 0.85 },
        { ticker: 'GOLD', name: 'Barrick Gold', price: 16.20, change: -0.15 },
        { ticker: 'FNV', name: 'Franco-Nevada', price: 112.30, change: 1.40 },
        { ticker: 'AEM', name: 'Agnico Eagle', price: 62.80, change: 0.90 },
        { ticker: 'GLD', name: 'SPDR Gold Trust', price: 205.50, change: 1.20 },
      ];
    case 'XAG':
      return [
        { ticker: 'PAAS', name: 'Pan American', price: 14.20, change: 0.35 },
        { ticker: 'AG', name: 'First Majestic', price: 5.10, change: -0.10 },
        { ticker: 'HL', name: 'Hecla Mining', price: 4.80, change: 0.15 },
        { ticker: 'SLV', name: 'iShares Silver', price: 22.50, change: 0.40 },
      ];
    case 'XPD':
    case 'XPT':
      return [
        { ticker: 'SBSW', name: 'Sibanye Stillwater', price: 4.50, change: -0.20 },
        { ticker: 'IMPUY', name: 'Impala Platinum', price: 6.20, change: 0.10 },
        { ticker: 'PALL', name: 'Aberdeen Palladium', price: 95.50, change: -1.20 },
        { ticker: 'PPLT', name: 'Aberdeen Platinum', price: 85.20, change: 0.80 },
      ];
    case 'XCU':
      return [
        { ticker: 'FCX', name: 'Freeport-McMoRan', price: 42.20, change: 1.15 },
        { ticker: 'SCCO', name: 'Southern Copper', price: 88.10, change: 2.40 },
        { ticker: 'TECK', name: 'Teck Resources', price: 45.80, change: 0.60 },
        { ticker: 'COPX', name: 'Global X Copper', price: 38.50, change: 0.90 },
      ];
    case 'WTI':
      return [
        { ticker: 'XOM', name: 'Exxon Mobil', price: 105.20, change: 1.25 },
        { ticker: 'CVX', name: 'Chevron Corp', price: 152.10, change: -0.45 },
        { ticker: 'COP', name: 'ConocoPhillips', price: 118.30, change: 1.40 },
        { ticker: 'OXY', name: 'Occidental', price: 62.80, change: 0.80 },
        { ticker: 'USO', name: 'US Oil Fund', price: 75.50, change: 1.10 },
      ];
    default:
      return [];
  }
};

type Tab = 'FEED' | 'STOCKS' | 'INTEL';

export default function RightSidebar() {
  const { activeCommodity } = useCommodity();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('FEED');

  // IAEA PRIS Data State (Used for URA)
  const [reactorData, setReactorData] = useState({ active: 440, building: 60, capacity: 390 });
  const [isReactorLoading, setIsReactorLoading] = useState(false);
  const [reactorDataSource, setReactorDataSource] = useState<'LIVE' | 'CACHED'>('CACHED');

  useEffect(() => {
    const fetchNews = async () => {
      setIsLoading(true);
      try {
        // Simulated API call delay
        setTimeout(() => {
          setNews(generateMockNews(activeCommodity.name));
          setIsLoading(false);
        }, 800);
      } catch (error) {
        console.error("Failed to fetch news", error);
        setIsLoading(false);
      }
    };

    fetchNews();
  }, [activeCommodity.id]);

  const fetchReactorData = async () => {
    if (activeCommodity.id !== 'URA') return;
    
    setIsReactorLoading(true);
    try {
      const apiKey = import.meta.env.VITE_IAEA_API_KEY;
      if (!apiKey) throw new Error("No IAEA API key found");

      // Example fetch to IAEA Open Data Platform
      const res = await fetch('https://data.iaea.org/api/v1/pris/reactors/summary', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'application/json'
        }
      });
      
      if (!res.ok) throw new Error("Failed to fetch IAEA data");
      const data = await res.json();
      
      setReactorData({
        active: data.activeReactors || 440,
        building: data.underConstruction || 60,
        capacity: Math.round((data.totalCapacityMW || 390000) / 1000)
      });
      setReactorDataSource('LIVE');
    } catch (error) {
      console.warn("IAEA Fetch failed, falling back to cached data:", error);
      // Fallback to cached/mock data
      setReactorData({ active: 440, building: 60, capacity: 390 });
      setReactorDataSource('CACHED');
    } finally {
      setIsReactorLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'INTEL') {
      fetchReactorData();
    }
  }, [activeTab, activeCommodity.id]);

  const renderIntelContent = () => {
    switch (activeCommodity.id) {
      case 'URA':
        return (
          <div className="space-y-6">
            {/* Reactors */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Global Reactors</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[8px] px-1.5 py-0.5 rounded border ${reactorDataSource === 'LIVE' ? 'border-[#00ff9d] text-[#00ff9d] bg-[#00ff9d]/10' : 'border-gray-600 text-gray-500 bg-gray-800/50'}`}>
                    {reactorDataSource}
                  </span>
                  <button onClick={fetchReactorData} className={`text-gray-500 hover:text-white ${isReactorLoading ? 'animate-spin' : ''}`} style={{ color: isReactorLoading ? activeCommodity.color : undefined }}>
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>
              </div>
              
              {isReactorLoading ? (
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-16 bg-[#222222] rounded animate-pulse"></div>
                  <div className="h-16 bg-[#222222] rounded animate-pulse"></div>
                  <div className="col-span-2 h-10 bg-[#222222] rounded animate-pulse"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded">
                    <div className="text-gray-500 mb-1">ACTIVE</div>
                    <div className="text-xl" style={{ color: activeCommodity.color }}>{reactorData.active}</div>
                  </div>
                  <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded">
                    <div className="text-gray-500 mb-1">BUILDING</div>
                    <div className="text-xl text-[#ffcc00]">{reactorData.building}</div>
                  </div>
                  <div className="col-span-2 p-3 bg-[#0a0a0a] border border-[#222222] rounded flex justify-between items-center">
                    <span className="text-gray-500">TOTAL CAPACITY</span>
                    <span className="text-white font-bold">~{reactorData.capacity} GWe</span>
                  </div>
                </div>
              )}
              <div className="mt-2 text-[10px] font-mono text-gray-600 text-right">SRC: IAEA PRIS</div>
            </div>

            {/* Mines */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Global Mines</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: WNA</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between text-gray-400 border-b border-[#222222] pb-2 mb-2">
                  <span>GLOBAL PROD.</span>
                  <span className="text-white">49,355 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">1. KAZAKHSTAN</span>
                  <span style={{ color: activeCommodity.color }}>43%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">2. CANADA</span>
                  <span style={{ color: activeCommodity.color }}>15%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">3. NAMIBIA</span>
                  <span style={{ color: activeCommodity.color }}>11%</span>
                </div>
              </div>
            </div>

            {/* Regulations */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Regulations</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: NRC ADAMS</span>
              </div>
              <div className="space-y-2">
                <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded hover:border-gray-600 transition-colors cursor-pointer group">
                  <div className="text-[10px] text-[#ffcc00] font-mono mb-1">DOC-2026-03-15</div>
                  <div className="text-xs text-gray-300 group-hover:text-white transition-colors">Design Certification Update & Safety Standards</div>
                </div>
                <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded hover:border-gray-600 transition-colors cursor-pointer group">
                  <div className="text-[10px] text-[#ffcc00] font-mono mb-1">DOC-2026-03-12</div>
                  <div className="text-xs text-gray-300 group-hover:text-white transition-colors">Recovery Facility License Renewal Docket</div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'XAU':
      case 'XAG':
      case 'XPD':
      case 'XPT':
        return (
          <div className="space-y-6">
            {/* Reserves */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Global Reserves</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: WORLD GOLD COUNCIL</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between text-gray-400 border-b border-[#222222] pb-2 mb-2">
                  <span>CENTRAL BANK DEMAND</span>
                  <span className="text-white">+1,037 t (YoY)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">1. USA</span>
                  <span style={{ color: activeCommodity.color }}>8,133 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">2. GERMANY</span>
                  <span style={{ color: activeCommodity.color }}>3,352 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">3. ITALY</span>
                  <span style={{ color: activeCommodity.color }}>2,451 t</span>
                </div>
              </div>
            </div>

            {/* Production */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Top Producers</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: USGS</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">1. CHINA</span>
                  <span style={{ color: activeCommodity.color }}>370 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">2. AUSTRALIA</span>
                  <span style={{ color: activeCommodity.color }}>310 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">3. RUSSIA</span>
                  <span style={{ color: activeCommodity.color }}>310 t</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'XCU':
        return (
          <div className="space-y-6">
            {/* Demand */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Industrial Demand</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: ICSG</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between text-gray-400 border-b border-[#222222] pb-2 mb-2">
                  <span>EV SECTOR GROWTH</span>
                  <span className="text-white">+18% (YoY)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">EQUIPMENT</span>
                  <span style={{ color: activeCommodity.color }}>32%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">CONSTRUCTION</span>
                  <span style={{ color: activeCommodity.color }}>28%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">INFRASTRUCTURE</span>
                  <span style={{ color: activeCommodity.color }}>16%</span>
                </div>
              </div>
            </div>

            {/* Production */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Top Producers</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: USGS</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">1. CHILE</span>
                  <span style={{ color: activeCommodity.color }}>5,000k t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">2. PERU</span>
                  <span style={{ color: activeCommodity.color }}>2,600k t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">3. DRC</span>
                  <span style={{ color: activeCommodity.color }}>2,500k t</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'WTI':
        return (
          <div className="space-y-6">
            {/* Supply */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Global Supply</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: EIA / OPEC</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between text-gray-400 border-b border-[#222222] pb-2 mb-2">
                  <span>GLOBAL PROD.</span>
                  <span className="text-white">102.1m bpd</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">1. USA</span>
                  <span style={{ color: activeCommodity.color }}>13.3m bpd</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">2. RUSSIA</span>
                  <span style={{ color: activeCommodity.color }}>9.5m bpd</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">3. SAUDI ARABIA</span>
                  <span style={{ color: activeCommodity.color }}>9.0m bpd</span>
                </div>
              </div>
            </div>

            {/* Inventory */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4" style={{ color: activeCommodity.color }} />
                  <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">US Inventory</h2>
                </div>
                <span className="text-[10px] font-mono text-gray-600">SRC: EIA</span>
              </div>
              <div className="p-3 bg-[#0a0a0a] border border-[#222222] rounded font-mono text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">COMMERCIAL</span>
                  <span className="text-white">447.2m bbls</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">SPR</span>
                  <span className="text-white">362.3m bbls</span>
                </div>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#222222]">
                  <span className="text-gray-500">WEEKLY CHANGE</span>
                  <span className="text-[#ff3333]">-1.5m bbls</span>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const stocksToDisplay = getMockStocks(activeCommodity.id);

  return (
    <aside className="w-80 border-l border-[#222222] bg-[#141414]/90 backdrop-blur-md flex flex-col z-20 h-full">
      {/* Tabs Header */}
      <div className="flex border-b border-[#222222] bg-[#0a0a0a]">
        {(['FEED', 'STOCKS', 'INTEL'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-xs font-mono tracking-widest transition-colors ${
              activeTab === tab 
                ? 'border-b-2 bg-[#222222]' 
                : 'text-gray-500 hover:text-gray-300'
            }`}
            style={activeTab === tab ? { color: activeCommodity.color, borderColor: activeCommodity.color } : {}}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* FEED TAB */}
        {activeTab === 'FEED' && (
          <>
            <div className="flex items-center gap-2 mb-2">
              <Newspaper className="w-4 h-4" style={{ color: activeCommodity.color }} />
              <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Live News Feed</h2>
            </div>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse border border-[#222222] rounded p-4 bg-[#0a0a0a]">
                  <div className="h-4 bg-[#222222] rounded w-3/4 mb-3"></div>
                  <div className="h-3 bg-[#222222] rounded w-1/2 mb-4"></div>
                  <div className="h-2 bg-[#222222] rounded w-full mb-2"></div>
                  <div className="h-2 bg-[#222222] rounded w-5/6"></div>
                </div>
              ))
            ) : (
              news.map((item) => (
                <a 
                  key={item.id} 
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block border border-[#222222] rounded p-4 bg-[#0a0a0a] hover:bg-[#222222] transition-all group"
                >
                  <h3 className="text-sm font-medium text-gray-200 mb-2 transition-colors line-clamp-2" style={{ color: activeCommodity.color }}>
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs font-mono text-gray-500 mb-3">
                    <span className="text-[#ffcc00]">{item.source}</span>
                    <span>{item.time}</span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                    {item.excerpt}
                  </p>
                </a>
              ))
            )}
          </>
        )}

        {/* STOCKS TAB */}
        {activeTab === 'STOCKS' && (
          <>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4" style={{ color: activeCommodity.color }} />
                <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Equities</h2>
              </div>
              <span className="text-[10px] font-mono text-gray-600">SRC: FINNHUB</span>
            </div>
            <div className="space-y-2">
              {stocksToDisplay.map((stock) => {
                const isPositive = stock.change >= 0;
                return (
                  <div key={stock.ticker} className="flex items-center justify-between p-3 border border-[#222222] rounded bg-[#0a0a0a] hover:border-gray-600 transition-colors">
                    <div>
                      <div className="font-mono font-bold text-white">{stock.ticker}</div>
                      <div className="text-[10px] text-gray-500 uppercase tracking-wider">{stock.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm text-white">${stock.price.toFixed(2)}</div>
                      <div className={`flex items-center justify-end gap-1 font-mono text-xs ${isPositive ? 'text-[#00ff9d]' : 'text-[#ff3333]'}`}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(stock.change).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 p-3 border border-[#222222] border-dashed rounded bg-[#0a0a0a]/50 text-xs text-gray-500 font-mono text-center">
              Awaiting live Finnhub API connection...
            </div>
          </>
        )}

        {/* INTEL TAB */}
        {activeTab === 'INTEL' && renderIntelContent()}
      </div>
    </aside>
  );
}

