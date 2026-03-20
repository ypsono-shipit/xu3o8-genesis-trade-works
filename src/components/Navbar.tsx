import { useEffect, useState } from 'react';
import { Activity, Radio, Globe, ChevronDown, Wallet, LogOut } from 'lucide-react';
import { useCommodity, COMMODITIES, CommodityId } from '../context/CommodityContext';
import { useWallet } from '../context/WalletContext';

export default function Navbar() {
  const [time, setTime] = useState(new Date());
  const { activeCommodity, setActiveCommodity } = useCommodity();
  const { address, isConnected, isArbitrum, connect, disconnect } = useWallet();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-14 border-b border-[#222222] bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-between px-3 md:px-6 z-30 relative shrink-0">
      {/* Left */}
      <div className="flex items-center gap-2 md:gap-4 min-w-0">
        <div className="flex items-center gap-2 shrink-0" style={{ color: activeCommodity.color }}>
          <Radio className="w-5 h-5 animate-pulse" />
          <h1 className="hidden sm:block font-mono font-bold text-xl tracking-wider">
            {activeCommodity.id === 'URA' ? 'xU3O8 TERMINAL' : `${activeCommodity.id} TERMINAL`}
          </h1>
        </div>

        {/* Commodity dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 bg-[#141414] border border-[#222222] rounded font-mono text-xs hover:border-gray-500 transition-colors"
          >
            <span style={{ color: activeCommodity.color }} className="font-bold">{activeCommodity.id}</span>
            <span className="hidden md:inline text-gray-400">- {activeCommodity.name}</span>
            <ChevronDown className="w-3 h-3 text-gray-500 shrink-0" />
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[#141414] border border-[#222222] rounded shadow-xl overflow-hidden z-50">
              {(Object.keys(COMMODITIES) as CommodityId[]).map((id) => {
                const comm = COMMODITIES[id];
                return (
                  <button
                    key={id}
                    onClick={() => { setActiveCommodity(id); setIsDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2 font-mono text-xs hover:bg-[#222222] transition-colors flex flex-col gap-1 ${activeCommodity.id === id ? 'bg-[#222222]' : ''}`}
                  >
                    <div className="flex justify-between items-center">
                      <span style={{ color: comm.color }} className="font-bold">{comm.symbol}</span>
                      <span className="text-gray-400">{comm.name}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 truncate">{comm.notes}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* uranium.io link — desktop only */}
        <div className="hidden md:flex items-center gap-2">
          <div className="h-4 w-px bg-[#222222] mx-2" />
          <a
            href="https://uranium.io"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-gray-400 hover:text-[#00ff9d] transition-colors flex items-center gap-1"
          >
            <Globe className="w-3 h-3" />
            uranium.io
          </a>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 md:gap-6 font-mono text-xs shrink-0">
        {/* Status indicators — desktop only */}
        <div className="hidden md:flex items-center gap-2 text-gray-400">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeCommodity.color }} />
          SYSTEM ONLINE
        </div>
        <div className="hidden md:flex items-center gap-2 text-gray-400">
          <Activity className="w-3 h-3" style={{ color: activeCommodity.color }} />
          LATENCY: 12ms
        </div>
        <div className="hidden md:flex px-3 py-1 rounded border" style={{ color: activeCommodity.color, backgroundColor: `${activeCommodity.color}10`, borderColor: `${activeCommodity.color}20` }}>
          {time.toISOString().replace('T', ' ').substring(0, 19)} UTC
        </div>

        {/* Wallet button */}
        {isConnected ? (
          <div className="flex items-center gap-1.5 md:gap-2">
            <div className={`flex items-center gap-1.5 px-2 md:px-3 py-1 rounded border text-[10px] ${isArbitrum ? 'border-green-500/30 text-green-400 bg-green-500/5' : 'border-orange-500/30 text-orange-400 bg-orange-500/5'}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isArbitrum ? 'bg-green-400 animate-pulse' : 'bg-orange-400'}`} />
              {address?.slice(0, 6)}…{address?.slice(-4)}
            </div>
            <button onClick={disconnect} className="text-gray-600 hover:text-red-400 transition-colors" title="Disconnect">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={connect}
            className="flex items-center gap-1.5 px-2 md:px-3 py-1.5 rounded border border-[#333] text-gray-400 hover:border-[#555] hover:text-gray-200 transition-all text-xs"
          >
            <Wallet className="w-3 h-3" />
            <span className="hidden sm:inline">Connect Wallet</span>
          </button>
        )}
      </div>
    </header>
  );
}
