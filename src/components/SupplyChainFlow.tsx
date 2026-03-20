import { ChevronRight } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';

interface Stage {
  label: string;
  tickers: string[];
}

const SUPPLY_CHAINS: Record<string, Stage[]> = {
  URA: [
    { label: 'MINING',      tickers: ['CCJ', 'NXE', 'DNN', 'UEC', 'UUUU', 'URG'] },
    { label: 'YELLOWCAKE',  tickers: ['CCJ', 'UUUU', 'LEU'] },
    { label: 'ENRICHMENT',  tickers: ['LEU', 'BWXT'] },
    { label: 'SMR / POWER', tickers: ['OKLO', 'SMR', 'CEG', 'VST', 'BWXT'] },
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
    { label: 'MINING',  tickers: ['SBSW', 'IMPUY', 'ANGPY', 'NMPMY'] },
    { label: 'REFINING', tickers: ['SBSW', 'IMPUY'] },
    { label: 'ETFs',    tickers: ['PALL', 'PPLT'] },
  ],
  XPT: [
    { label: 'MINING',   tickers: ['SBSW', 'IMPUY', 'ANGPY', 'NMPMY'] },
    { label: 'REFINING', tickers: ['SBSW', 'IMPUY'] },
    { label: 'ETFs',     tickers: ['PPLT'] },
  ],
  XCU: [
    { label: 'MINING',      tickers: ['FCX', 'SCCO', 'TECK', 'HBM', 'ERO'] },
    { label: 'SMELTING',    tickers: ['FCX', 'SCCO'] },
    { label: 'ETFs',        tickers: ['COPX', 'CPER'] },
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

      {/* Flow — horizontally scrollable */}
      <div className="flex items-start gap-1 overflow-x-auto pb-1 scrollbar-none">
        {chain.map((stage, i) => (
          <div key={stage.label} className="flex items-start gap-1 shrink-0">
            {/* Stage box */}
            <div
              className="rounded border p-2 min-w-[72px]"
              style={{ borderColor: `${color}30`, backgroundColor: `${color}08` }}
            >
              <div
                className="text-[8px] font-mono font-bold tracking-widest mb-1.5 whitespace-nowrap"
                style={{ color }}
              >
                {stage.label}
              </div>
              <div className="flex flex-wrap gap-1">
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
            </div>

            {/* Arrow between stages */}
            {i < chain.length - 1 && (
              <ChevronRight className="w-3.5 h-3.5 mt-3 shrink-0" style={{ color: `${color}40` }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
