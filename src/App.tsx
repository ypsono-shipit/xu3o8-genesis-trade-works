/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BarChart2, Globe, Zap, Newspaper } from 'lucide-react';
import Navbar from './components/Navbar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Centerpiece from './components/Centerpiece';
import BottomBar from './components/BottomBar';
import GeigerCounter from './components/GeigerCounter';
import TradeTicket from './components/TradeTicket';
import { CommodityProvider, useCommodity } from './context/CommodityContext';
import { WalletProvider } from './context/WalletContext';

type MobilePanel = 'chart' | 'market' | 'trade' | 'news';

const MOBILE_TABS: { id: MobilePanel; label: string; Icon: React.ElementType }[] = [
  { id: 'chart',  label: 'Chart',  Icon: BarChart2 },
  { id: 'market', label: 'Market', Icon: Globe },
  { id: 'trade',  label: 'Trade',  Icon: Zap },
  { id: 'news',   label: 'News',   Icon: Newspaper },
];

function AppLayout() {
  const { activeCommodity } = useCommodity();
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('market');

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0a0a] text-white overflow-hidden relative">
      <div className="scanlines" />
      <div className="vignette" />

      <Navbar />

      {/* Main content — pb-14 on mobile reserves space above the tab bar */}
      <div className="flex flex-1 overflow-hidden relative z-10 w-full max-w-[1920px] mx-auto pb-14 md:pb-0">

        {/* Chart — LeftSidebar */}
        <div className={`h-full overflow-hidden flex-col ${mobilePanel === 'chart' ? 'flex w-full' : 'hidden'} md:flex md:w-auto`}>
          <LeftSidebar />
        </div>

        {/* Market — 3D Centerpiece */}
        <main className={`relative h-full flex-1 ${mobilePanel === 'market' ? 'flex' : 'hidden'} md:flex`}>
          <Centerpiece />
        </main>

        {/* Trade — TradeTicket */}
        <div className={`h-full overflow-hidden flex-col border-l border-[#222] ${mobilePanel === 'trade' ? 'flex w-full' : 'hidden'} md:flex md:w-64`}>
          <TradeTicket />
        </div>

        {/* News — RightSidebar */}
        <div className={`h-full overflow-hidden flex-col ${mobilePanel === 'news' ? 'flex w-full' : 'hidden'} md:flex md:w-auto`}>
          <RightSidebar />
        </div>
      </div>

      <BottomBar />
      <GeigerCounter />

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-t border-[#222] flex items-stretch h-14">
        {MOBILE_TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setMobilePanel(id)}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
            style={{ color: mobilePanel === id ? activeCommodity.color : '#4b5563' }}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9px] font-mono tracking-widest">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0a0a0a] text-[#00ff9d] font-mono flex-col gap-4">
        <div className="text-2xl animate-pulse tracking-widest">INITIATING xU3O8 TERMINAL...</div>
        <div className="w-64 h-1 bg-[#222222] rounded overflow-hidden">
          <div className="h-full bg-[#00ff9d] animate-[loading_1.5s_ease-in-out_forwards]" style={{ width: '0%' }}></div>
        </div>
        <style>{`
          @keyframes loading {
            0% { width: 0%; }
            50% { width: 70%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <CommodityProvider>
      <WalletProvider>
        <AppLayout />
      </WalletProvider>
    </CommodityProvider>
  );
}
