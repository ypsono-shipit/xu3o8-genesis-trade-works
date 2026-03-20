import { ChevronDown } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';

interface Stage {
  label: string;
  subtitle?: string;
  tickers: string[];
  tip?: string;
}

const SUPPLY_CHAINS: Record<string, Stage[]> = {
  URA: [
    {
      label: 'EXPLORATION & MINING',
      subtitle: 'Upstream ore — open-pit, ISR, in-situ',
      tickers: ['CCJ', 'UEC', 'NXE', 'DNN', 'UUUU', 'URG', 'UROY'],
      tip: 'Highest volatility — core of price-tracking panel. CCJ ~$46B largest.',
    },
    {
      label: 'MILLING & YELLOWCAKE (U₃O₈)',
      subtitle: 'Ore → yellowcake concentrate',
      tickers: ['UUUU', 'UEC', 'CCJ'],
      tip: 'Ties directly to physical spot price & 3D ore visual.',
    },
    {
      label: 'CONVERSION & ENRICHMENT',
      subtitle: 'UF₆ conversion + enrichment incl. HALEU for SMRs',
      tickers: ['LEU', 'CCJ', 'UEC'],
      tip: 'Growing fast — monitor NRC ADAMS for regulatory alerts. LEU strong performer.',
    },
    {
      label: 'FUEL FABRICATION & COMPONENTS',
      subtitle: 'Nuclear components, fuel services, reactor parts',
      tickers: ['BWXT'],
      tip: 'Stable revenue play — pairs well with SMR news flow.',
    },
    {
      label: 'NUCLEAR POWER GENERATION',
      subtitle: 'Own/operate reactors & sell power to grid',
      tickers: ['CEG', 'VST'],
      tip: 'Utilities with massive fleets. CEG ~$115B. Link to EIA outage data.',
    },
    {
      label: 'ADVANCED REACTORS / SMRs',
      subtitle: 'Design & deploy small modular reactors',
      tickers: ['OKLO', 'SMR', 'NNE'],
      tip: 'Future of the chain — high-growth, highest risk. Watch news feed closely.',
    },
  ],
  XAU: [
    { label: 'MINING',    tickers: ['NEM', 'GOLD', 'AEM', 'KGC', 'AU', 'AGI', 'IAG'] },
    { label: 'STREAMING', tickers: ['FNV', 'WPM', 'RGLD'] },
    { label: 'ETFs',      tickers: ['GLD', 'GDX', 'GDXJ'] },
  ],
  XAG: [
    { label: 'MINING',    tickers: ['PAAS', 'AG', 'HL', 'CDE', 'MAG', 'SILV'] },
    { label: 'STREAMING', tickers: ['WPM'] },
    { label: 'ETFs',      tickers: ['SLV', 'PSLV'] },
  ],
  XPD: [
    { label: 'MINING',   tickers: ['SBSW', 'IMPUY', 'ANGPY', 'NMPMY'] },
    { label: 'REFINING', tickers: ['SBSW', 'IMPUY'] },
    { label: 'ETFs',     tickers: ['PALL', 'PPLT'] },
  ],
  XPT: [
    { label: 'MINING',   tickers: ['SBSW', 'IMPUY', 'ANGPY', 'NMPMY'] },
    { label: 'REFINING', tickers: ['SBSW', 'IMPUY'] },
    { label: 'ETFs',     tickers: ['PPLT'] },
  ],
  XCU: [
    { label: 'MINING',   tickers: ['FCX', 'SCCO', 'TECK', 'HBM', 'ERO'] },
    { label: 'SMELTING', tickers: ['FCX', 'SCCO'] },
    { label: 'ETFs',     tickers: ['COPX', 'CPER'] },
  ],
  WTI: [
    { label: 'E&P',      tickers: ['XOM', 'CVX', 'COP', 'EOG', 'OXY', 'DVN', 'FANG', 'MRO'] },
    { label: 'SERVICES', tickers: ['HAL', 'SLB'] },
    { label: 'ETFs',     tickers: ['USO'] },
  ],
};

export default function SupplyChainFlow() {
  const { activeCommodity } = useCommodity();
  const chain = SUPPLY_CHAINS[activeCommodity.id];
  if (!chain) return null;

  const color = activeCommodity.color;

  return (
    <div className="border border-[#1a1a1a] rounded bg-[#0a0a0a] p-3 mb-1">
      <div className="text-[9px] font-mono text-gray-600 tracking-widest uppercase mb-3">
        Supply Chain
      </div>

      <div className="flex flex-col gap-1">
        {chain.map((stage, i) => (
          <div key={stage.label} className="flex flex-col items-center">
            <div
              className="rounded border p-2 w-full"
              style={{ borderColor: `${color}30`, backgroundColor: `${color}08` }}
            >
              {/* Stage label */}
              <div
                className="text-[8px] font-mono font-bold tracking-widest"
                style={{ color }}
              >
                {stage.label}
              </div>

              {/* Subtitle */}
              {stage.subtitle && (
                <div className="text-[9px] text-gray-500 mt-0.5 mb-1.5 leading-tight">
                  {stage.subtitle}
                </div>
              )}

              {/* Tickers */}
              <div className="flex flex-wrap gap-1 mt-1">
                {stage.tickers.map(t => (
                  <span
                    key={t}
                    className="text-[9px] font-mono px-1 py-0.5 rounded"
                    style={{
                      color: `${color}cc`,
                      backgroundColor: `${color}15`,
                      border: `1px solid ${color}20`,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              {/* Tip */}
              {stage.tip && (
                <div className="text-[9px] text-gray-600 mt-1.5 pt-1.5 border-t leading-tight" style={{ borderColor: `${color}15` }}>
                  {stage.tip}
                </div>
              )}
            </div>

            {i < chain.length - 1 && (
              <ChevronDown className="w-3.5 h-3.5 my-0.5 shrink-0" style={{ color: `${color}40` }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
