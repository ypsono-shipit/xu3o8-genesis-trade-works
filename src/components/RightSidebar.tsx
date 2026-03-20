import { useEffect, useState } from 'react';
import { Newspaper, TrendingUp, TrendingDown, Activity, Factory, FileText, Database, RefreshCw, Globe, Zap, Truck, Sparkles } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';
import { fetchStocks, StockQuote } from '../services/finnhubService';
import { fetchGNews, fetchSummary, GNewsArticle } from '../services/gnewsService';
import SupplyChainFlow from './SupplyChainFlow';

type Tab = 'FEED' | 'STOCKS' | 'INTEL';

export default function RightSidebar() {
  const { activeCommodity } = useCommodity();
  const [news, setNews] = useState<GNewsArticle[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [isNewsLoading, setIsNewsLoading] = useState(true);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [isStocksLoading, setIsStocksLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('FEED');

  // IAEA PRIS Data State (Used for URA)
  const [reactorData, setReactorData] = useState({ active: 440, building: 60, capacity: 390 });
  const [isReactorLoading, setIsReactorLoading] = useState(false);
  const [reactorDataSource, setReactorDataSource] = useState<'LIVE' | 'CACHED'>('CACHED');

  useEffect(() => {
    setIsNewsLoading(true);
    setIsSummaryLoading(true);
    setIsStocksLoading(true);
    setSummary(null);

    fetchGNews(activeCommodity.id)
      .then(articles => {
        setNews(articles);
        setIsNewsLoading(false);
        // Fetch Gemini summary after articles load
        fetchSummary(activeCommodity.id, articles)
          .then(setSummary)
          .finally(() => setIsSummaryLoading(false));
      })
      .catch(() => { setIsNewsLoading(false); setIsSummaryLoading(false); });

    fetchStocks(activeCommodity.id)
      .then(setStocks)
      .finally(() => setIsStocksLoading(false));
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

  return (
    <aside className="w-full md:w-80 border-l border-[#222222] bg-[#141414]/90 backdrop-blur-md flex flex-col z-20 h-full">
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
            {/* Gemini daily summary */}
            <div className="border border-[#1a1a1a] rounded bg-[#0a0a0a] p-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-3.5 h-3.5" style={{ color: activeCommodity.color }} />
                <span className="text-[10px] font-mono tracking-widest uppercase" style={{ color: activeCommodity.color }}>
                  AI Daily Brief
                </span>
                <span className="text-[9px] font-mono text-gray-700 ml-auto">Gemini · {new Date().toLocaleDateString()}</span>
              </div>
              {isSummaryLoading ? (
                <div className="space-y-1.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-2.5 bg-[#1a1a1a] rounded animate-pulse" style={{ width: `${75 + i * 5}%` }} />
                  ))}
                </div>
              ) : summary ? (
                <div className="space-y-1.5">
                  {summary.split('\n').filter(l => l.trim()).map((line, i) => (
                    <p key={i} className="text-[11px] text-gray-400 leading-relaxed">{line}</p>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-gray-600 font-mono">Summary unavailable</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Newspaper className="w-4 h-4" style={{ color: activeCommodity.color }} />
                <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">News Feed</h2>
              </div>
              <span className="text-[10px] font-mono text-gray-600">SRC: GNEWS</span>
            </div>

            {isNewsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse border border-[#222222] rounded p-4 bg-[#0a0a0a]">
                  <div className="h-4 bg-[#222222] rounded w-3/4 mb-3"></div>
                  <div className="h-3 bg-[#222222] rounded w-1/2 mb-4"></div>
                  <div className="h-2 bg-[#222222] rounded w-full mb-2"></div>
                  <div className="h-2 bg-[#222222] rounded w-5/6"></div>
                </div>
              ))
            ) : news.length === 0 ? (
              <div className="p-4 text-center text-xs font-mono text-gray-600 border border-[#222] border-dashed rounded">
                No recent news found
              </div>
            ) : (
              news.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block border border-[#222222] rounded p-4 bg-[#0a0a0a] hover:bg-[#222222] transition-all group"
                >
                  <h3 className="text-sm font-medium mb-2 transition-colors line-clamp-2" style={{ color: activeCommodity.color }}>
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
            <SupplyChainFlow />

            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4" style={{ color: activeCommodity.color }} />
                <h2 className="text-gray-300 font-mono text-xs tracking-widest uppercase">Equities</h2>
              </div>
              <span className="text-[10px] font-mono text-gray-600">SRC: FINNHUB</span>
            </div>
            {isStocksLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse flex justify-between p-3 border border-[#222222] rounded bg-[#0a0a0a]">
                  <div className="space-y-2">
                    <div className="h-4 bg-[#222222] rounded w-12"></div>
                    <div className="h-3 bg-[#222222] rounded w-24"></div>
                  </div>
                  <div className="space-y-2 text-right">
                    <div className="h-4 bg-[#222222] rounded w-16"></div>
                    <div className="h-3 bg-[#222222] rounded w-12 ml-auto"></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-2">
                {stocks.map((stock) => {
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
                          {isPositive ? '+' : ''}{stock.change.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* INTEL TAB */}
        {activeTab === 'INTEL' && renderIntelContent()}
      </div>
    </aside>
  );
}

