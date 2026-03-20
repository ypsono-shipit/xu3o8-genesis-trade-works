import { ExternalLink, ShieldCheck, Zap, Activity } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';

export default function BottomBar() {
  const { activeCommodity } = useCommodity();
  
  return (
    <footer className="hidden md:flex h-10 border-t border-[#222222] bg-[#0a0a0a]/90 items-center justify-between px-4 z-20 relative text-xs font-mono text-gray-500">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: activeCommodity.color }} />
          <span>ORACLE SYNC: VERIFIED</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-[#ffcc00]" />
          <span>NETWORK: ETHERLINK MAINNET</span>
        </div>
        <div className="flex items-center gap-1.5 ml-4 border border-[#222222] px-2 py-0.5 rounded bg-[#141414]">
          <Activity className="w-3 h-3" style={{ color: activeCommodity.color }} />
          <span className="text-gray-400">Powered by <span className="text-white font-bold">Ostium</span></span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <a href="https://app.uranium.io" target="_blank" rel="noreferrer" className="flex items-center gap-1 transition-colors" style={{ color: activeCommodity.color }}>
          app.uranium.io <ExternalLink className="w-3 h-3" />
        </a>
        <a href="https://price.uranium.io" target="_blank" rel="noreferrer" className="flex items-center gap-1 transition-colors" style={{ color: activeCommodity.color }}>
          price oracle <ExternalLink className="w-3 h-3" />
        </a>
        <div className="h-3 w-px bg-[#222222]" />
        <span className="text-gray-600">EXCHANGES:</span>
        <a href="#" className="hover:text-white transition-colors">Gate.io</a>
        <a href="#" className="hover:text-white transition-colors">MEXC</a>
        <a href="#" className="hover:text-white transition-colors">KuCoin</a>
      </div>
    </footer>
  );
}
