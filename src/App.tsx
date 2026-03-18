/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Centerpiece from './components/Centerpiece';
import BottomBar from './components/BottomBar';
import GeigerCounter from './components/GeigerCounter';
import { CommodityProvider } from './context/CommodityContext';

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Simulate initial boot sequence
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
      <div className="flex flex-col h-screen w-screen bg-[#0a0a0a] text-white overflow-hidden relative">
        <div className="scanlines" />
        <div className="vignette" />
        
        <Navbar />
        
        <div className="flex flex-1 overflow-hidden relative z-10 w-full max-w-[1920px] mx-auto">
          <LeftSidebar />
          
          <main className="flex-1 relative h-full">
            <Centerpiece />
          </main>
          
          <RightSidebar />
        </div>
        
        <BottomBar />
        <GeigerCounter />
      </div>
    </CommodityProvider>
  );
}
