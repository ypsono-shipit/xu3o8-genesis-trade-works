import React, { createContext, useContext, useState } from 'react';

export type CommodityId = 'URA' | 'XAU' | 'XAG' | 'XPD' | 'XPT' | 'XCU' | 'WTI';

export interface Commodity {
  id: CommodityId;
  symbol: string;
  name: string;
  notes: string;
  color: string;
  basePrice: number;
  maxLeverage: number;
}

export const COMMODITIES: Record<CommodityId, Commodity> = {
  URA: { id: 'URA', symbol: 'xU3O8 & URA / USD', name: 'Uranium (Global X ETF)', notes: 'Tracks physical uranium exposure, up to 30x leverage', color: '#00ff9d', basePrice: 86.42, maxLeverage: 30 },
  XAU: { id: 'XAU', symbol: 'XAU/USD', name: 'Gold', notes: 'Most popular, up to 100x leverage', color: '#ffd700', basePrice: 2150.50, maxLeverage: 100 },
  XAG: { id: 'XAG', symbol: 'XAG/USD', name: 'Silver', notes: 'Up to 50x leverage', color: '#c0c0c0', basePrice: 24.80, maxLeverage: 50 },
  XPD: { id: 'XPD', symbol: 'XPD/USD', name: 'Palladium', notes: 'Up to 50x leverage', color: '#e5e4e2', basePrice: 1050.20, maxLeverage: 50 },
  XPT: { id: 'XPT', symbol: 'XPT/USD', name: 'Platinum', notes: 'Up to 50x leverage', color: '#e5e4e2', basePrice: 920.40, maxLeverage: 50 },
  XCU: { id: 'XCU', symbol: 'XCU/USD', name: 'Copper (Spot)', notes: 'Up to 50x leverage', color: '#b87333', basePrice: 4.15, maxLeverage: 50 },
  WTI: { id: 'WTI', symbol: 'WTI/USD', name: 'US WTI Crude Oil (Spot)', notes: 'You already knew this one — up to 20x leverage', color: '#8b4513', basePrice: 82.50, maxLeverage: 20 },
};

interface CommodityContextType {
  activeCommodity: Commodity;
  setActiveCommodity: (id: CommodityId) => void;
}

const CommodityContext = createContext<CommodityContextType | undefined>(undefined);

export const CommodityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCommodityId, setActiveCommodityId] = useState<CommodityId>('URA');

  return (
    <CommodityContext.Provider
      value={{
        activeCommodity: COMMODITIES[activeCommodityId],
        setActiveCommodity: setActiveCommodityId,
      }}
    >
      {children}
    </CommodityContext.Provider>
  );
};

export const useCommodity = () => {
  const context = useContext(CommodityContext);
  if (!context) throw new Error('useCommodity must be used within a CommodityProvider');
  return context;
};
