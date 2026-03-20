import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Zap, AlertTriangle, CheckCircle, Loader, X, Wallet } from 'lucide-react';
import { useCommodity } from '../context/CommodityContext';
import { useWallet } from '../context/WalletContext';
import { fetchPrice, OstiumPrice } from '../services/ostiumService';
import {
  CONTRACTS, TRADING_ABI, USDC_ABI,
  PAIR_INDEX, BUILDER_ADDRESS, BUILDER_FEE_BPS, PRECISION_6,
} from '../lib/ostiumAbi';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SELECTORS = {
  balanceOf: '0x70a08231',
  allowance:  '0xdd62ed3e',
  approve:    '0x095ea7b3',
};

function toFixed6(n: number): bigint {
  return BigInt(Math.round(n * 1_000_000));
}

// PRECISION_18: split into int + decimal to avoid JS float overflow
function toFixed18(n: number): bigint {
  const intPart = Math.floor(n);
  const decPart = Math.round((n - intPart) * 1_000_000_000);
  return BigInt(intPart) * 1_000_000_000_000_000_000n + BigInt(decPart) * 1_000_000_000n;
}

function padAddress(addr: string): string {
  return addr.toLowerCase().replace('0x', '').padStart(64, '0');
}

function padUint256(n: bigint): string {
  return n.toString(16).padStart(64, '0');
}

// ─── Component ───────────────────────────────────────────────────────────────

type TxStatus = 'idle' | 'approving' | 'trading' | 'success' | 'error';

export default function TradeTicket() {
  const { activeCommodity } = useCommodity();
  const { address, isConnected, isArbitrum, connect, switchToArbitrum } = useWallet();

  const [price, setPrice] = useState<OstiumPrice | null>(null);
  const [direction, setDirection] = useState<'long' | 'short'>('long');
  const [collateral, setCollateral] = useState('50');
  const [leverage, setLeverage] = useState('10');
  const [slippage, setSlippage] = useState('1');
  const [status, setStatus] = useState<TxStatus>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<number | null>(null);

  const col = Number(collateral) || 0;
  const maxLev = activeCommodity.maxLeverage;
  const lev = Math.min(Number(leverage) || 1, maxLev);
  const posSize = col * lev;
  const slipPct = Number(slippage) || 1;

  // Live price polling
  useEffect(() => {
    let active = true;
    async function poll() {
      const p = await fetchPrice(activeCommodity.id);
      if (active) setPrice(p);
    }
    poll();
    const id = setInterval(poll, 7000);
    return () => { active = false; clearInterval(id); };
  }, [activeCommodity.id]);

  // Fetch USDC balance
  useEffect(() => {
    if (!isConnected || !address || !window.ethereum) return;
    async function fetchBalance() {
      try {
        const data = SELECTORS.balanceOf + padAddress(address!);
        const result: string = await window.ethereum.request({
          method: 'eth_call',
          params: [{ to: CONTRACTS.usdc, data }, 'latest'],
        });
        const raw = BigInt(result);
        setUsdcBalance(Number(raw) / 1_000_000); // USDC has 6 decimals
      } catch {}
    }
    fetchBalance();
  }, [address, isConnected, status]);

  const handleTrade = useCallback(async () => {
    if (!isConnected || !address || !price) return;
    if (!isArbitrum) { await switchToArbitrum(); return; }

    const pairIndex = PAIR_INDEX[activeCommodity.id];
    if (pairIndex === undefined) {
      setErrorMsg('Asset not available for trading on Ostium.');
      return;
    }

    setStatus('approving');
    setErrorMsg(null);
    setTxHash(null);

    try {
      const collateralRaw = toFixed6(col); // USDC 6 decimals

      // 1. Check & request USDC approval
      // The trading storage contract is the one that calls transferFrom, so it needs the allowance
      const allowanceData = SELECTORS.allowance + padAddress(address) + padAddress(CONTRACTS.tradingStorage);
      const allowanceHex: string = await window.ethereum.request({
        method: 'eth_call',
        params: [{ to: CONTRACTS.usdc, data: allowanceData }, 'latest'],
      });
      const currentAllowance = BigInt(allowanceHex);

      if (currentAllowance < collateralRaw) {
        // Approve max uint256
        const maxUint = (2n ** 256n - 1n).toString(16).padStart(64, '0');
        const approveData = '0x095ea7b3' + padAddress(CONTRACTS.tradingStorage) + maxUint;
        const approveTxHash: string = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [{ from: address, to: CONTRACTS.usdc, data: approveData }],
        });
        // Wait for approval
        await waitForTx(approveTxHash);
      }

      setStatus('trading');

      // 2. Encode openTrade calldata
      const midPrice = price.mid;
      const openPriceRaw = toFixed18(midPrice);      // PRECISION_18
      const slippageRaw = BigInt(Math.round(slipPct * 100)); // PRECISION_2 (1% = 100, max 9999)
      const leverageRaw = lev * 100;                // PRECISION_2 (10x = 1000)

      // TP / SL = 0 means no TP/SL
      const tpRaw = 0n;
      const slRaw = 0n;

      const tradeData = encodeTrade({
        collateral: collateralRaw,
        openPrice:  openPriceRaw,
        tp:         tpRaw,
        sl:         slRaw,
        trader:     address as `0x${string}`,
        leverage:   BigInt(leverageRaw),
        pairIndex:  BigInt(pairIndex),
        index:      0n,
        buy:        direction === 'long',
      }, slippageRaw);

      const tradeTxHash: string = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{ from: address, to: CONTRACTS.trading, data: tradeData }],
      });

      setTxHash(tradeTxHash);
      setStatus('success');
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Transaction failed');
      setStatus('error');
    }
  }, [address, isConnected, isArbitrum, activeCommodity, price, col, lev, slipPct, direction, switchToArbitrum]);

  // ABI-encode the openTrade call manually
  function encodeTrade(t: {
    collateral: bigint; openPrice: bigint; tp: bigint; sl: bigint;
    trader: `0x${string}`; leverage: bigint; pairIndex: bigint; index: bigint; buy: boolean;
  }, slippageP: bigint): string {
    // keccak256("openTrade((uint256,uint192,uint192,uint192,address,uint32,uint16,uint8,bool),(address,uint32),uint8,uint256)") = 0x742088c0
    const OPEN_TRADE_SELECTOR = '0x742088c0';

    const p = (n: bigint, bytes = 32) => n.toString(16).padStart(bytes * 2, '0');
    const pAddr = (a: string) => a.toLowerCase().replace('0x', '').padStart(64, '0');
    const pBool = (b: boolean) => (b ? 1n : 0n).toString(16).padStart(64, '0');

    // struct Trade (9 fields, packed into tuple)
    const tradeTuple =
      p(t.collateral) +     // collateral uint256
      p(t.openPrice) +      // openPrice uint192 (padded to 256)
      p(t.tp) +             // tp uint192
      p(t.sl) +             // sl uint192
      pAddr(t.trader) +     // trader address
      p(t.leverage) +       // leverage uint32
      p(t.pairIndex) +      // pairIndex uint16
      p(t.index) +          // index uint8
      pBool(t.buy);         // buy bool

    // struct BuilderFee (2 fields)
    const builderFeeTuple =
      pAddr(BUILDER_ADDRESS) +
      p(BigInt(BUILDER_FEE_BPS));

    // orderType: 0 = MARKET
    const orderType = p(0n);

    // slippageP
    const slippage = p(slippageP);

    return OPEN_TRADE_SELECTOR + tradeTuple + builderFeeTuple + orderType + slippage;
  }

  async function waitForTx(hash: string, maxWait = 60000): Promise<void> {
    const start = Date.now();
    while (Date.now() - start < maxWait) {
      const receipt = await window.ethereum.request({
        method: 'eth_getTransactionReceipt',
        params: [hash],
      });
      if (receipt) return;
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  const color = activeCommodity.color;
  const marketOpen = price?.isMarketOpen && !price?.isDayTradingClosed;

  return (
    <div className="h-full flex flex-col bg-[#0e0e0e] border-l border-[#222] font-mono">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#222] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5" style={{ color }} />
          <span className="text-xs font-bold tracking-widest" style={{ color }}>TRADE TICKET</span>
        </div>
        {price && (
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${marketOpen ? 'bg-green-400 animate-pulse' : 'bg-red-500'}`} />
            <span className={`text-[10px] ${marketOpen ? 'text-green-400' : 'text-red-400'}`}>
              {marketOpen ? 'MARKET OPEN' : 'CLOSED'}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Live price */}
        <div className="bg-[#111] border border-[#1a1a1a] rounded p-3">
          <div className="text-[10px] text-gray-600 mb-1">LIVE PRICE · {activeCommodity.symbol}</div>
          {price ? (
            <div className="space-y-1">
              <div className="text-xl font-bold" style={{ color }}>
                ${price.mid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              </div>
              <div className="flex gap-3 text-[10px] text-gray-500">
                <span>BID <span className="text-gray-400">${price.bid.toFixed(4)}</span></span>
                <span>ASK <span className="text-gray-400">${price.ask.toFixed(4)}</span></span>
              </div>
            </div>
          ) : (
            <div className="text-gray-600 text-xs animate-pulse">Loading price…</div>
          )}
        </div>

        {/* Direction */}
        <div>
          <div className="text-[10px] text-gray-600 mb-1.5">DIRECTION</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDirection('long')}
              className={`py-2.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                direction === 'long'
                  ? 'bg-green-500/20 border-green-500/60 text-green-400'
                  : 'bg-transparent border-[#222] text-gray-600 hover:border-green-500/30'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> LONG
            </button>
            <button
              onClick={() => setDirection('short')}
              className={`py-2.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                direction === 'short'
                  ? 'bg-red-500/20 border-red-500/60 text-red-400'
                  : 'bg-transparent border-[#222] text-gray-600 hover:border-red-500/30'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" /> SHORT
            </button>
          </div>
        </div>

        {/* Collateral */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-gray-600">COLLATERAL (USDC)</span>
            {usdcBalance !== null && (
              <button
                onClick={() => setCollateral(Math.floor(usdcBalance).toString())}
                className="text-[10px] text-gray-500 hover:text-gray-300"
              >
                BAL: ${usdcBalance.toFixed(2)}
              </button>
            )}
          </div>
          <div className="relative">
            <input
              type="number"
              value={collateral}
              onChange={e => setCollateral(e.target.value)}
              min="1"
              className="w-full bg-[#111] border border-[#222] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#333]"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">USDC</span>
          </div>
          <div className="flex gap-1 mt-1.5">
            {[10, 25, 50, 100].map(v => (
              <button key={v} onClick={() => setCollateral(v.toString())}
                className="flex-1 py-1 text-[10px] bg-[#111] border border-[#1a1a1a] rounded hover:border-[#333] text-gray-500 hover:text-gray-300 transition-colors">
                ${v}
              </button>
            ))}
          </div>
        </div>

        {/* Leverage */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-gray-600">LEVERAGE</span>
            <span className="text-[10px]" style={{ color }}>{lev}×</span>
          </div>
          <input
            type="range" min="1" max={maxLev} step="1"
            value={Math.min(Number(leverage), maxLev)}
            onChange={e => setLeverage(e.target.value)}
            className="w-full accent-current"
            style={{ accentColor: color }}
          />
          <div className="flex justify-between text-[9px] text-gray-700 mt-0.5">
            <span>1×</span><span>{Math.round(maxLev / 4)}×</span><span>{Math.round(maxLev / 2)}×</span><span>{maxLev}×</span>
          </div>
          <div className="flex gap-1 mt-1.5">
            {[2, 5, 10, Math.round(maxLev / 2), maxLev].filter((v, i, a) => a.indexOf(v) === i && v <= maxLev).map(v => (
              <button key={v} onClick={() => setLeverage(v.toString())}
                className={`flex-1 py-1 text-[10px] border rounded transition-colors ${
                  lev === v
                    ? 'border-current text-current'
                    : 'bg-[#111] border-[#1a1a1a] text-gray-500 hover:border-[#333]'
                }`}
                style={lev === v ? { color, borderColor: color } : {}}>
                {v}×
              </button>
            ))}
          </div>
        </div>

        {/* Slippage */}
        <div>
          <div className="text-[10px] text-gray-600 mb-1.5">MAX SLIPPAGE</div>
          <div className="flex gap-1">
            {[0.5, 1, 2].map(v => (
              <button key={v} onClick={() => setSlippage(v.toString())}
                className={`flex-1 py-1.5 text-[10px] border rounded transition-colors ${
                  Number(slippage) === v
                    ? 'border-current text-current'
                    : 'bg-[#111] border-[#1a1a1a] text-gray-500 hover:border-[#333]'
                }`}
                style={Number(slippage) === v ? { color, borderColor: color } : {}}>
                {v}%
              </button>
            ))}
            <input
              type="number" value={slippage} onChange={e => setSlippage(e.target.value)}
              className="w-14 bg-[#111] border border-[#222] rounded px-2 text-xs text-center text-white focus:outline-none"
              placeholder="%" min="0.1" max="10" step="0.1"
            />
          </div>
        </div>

        {/* Order summary */}
        {col > 0 && price && (
          <div className="bg-[#111] border border-[#1a1a1a] rounded p-3 space-y-1.5">
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-600">POSITION SIZE</span>
              <span className="text-white">${posSize.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-600">ENTRY PRICE</span>
              <span className="text-white">~${price.mid.toFixed(4)}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-600">LIQ. ESTIMATE</span>
              <span className="text-red-400">
                ~${direction === 'long'
                  ? (price.mid * (1 - 0.9 / lev)).toFixed(4)
                  : (price.mid * (1 + 0.9 / lev)).toFixed(4)}
              </span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-600">BUILDER FEE</span>
              <span className="text-gray-400">0.1% ({(col * 0.001).toFixed(2)} USDC)</span>
            </div>
          </div>
        )}

        {/* Status messages */}
        {status === 'success' && txHash && (
          <div className="flex items-start gap-2 bg-green-500/10 border border-green-500/30 rounded p-2">
            <CheckCircle className="w-3.5 h-3.5 text-green-400 mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-green-400 font-bold">TRADE SUBMITTED</div>
              <a
                href={`https://arbiscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-green-500/60 hover:text-green-400 underline break-all"
              >
                {txHash.slice(0, 20)}…
              </a>
            </div>
          </div>
        )}

        {status === 'error' && errorMsg && (
          <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded p-2">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
            <div className="text-[10px] text-red-400">{errorMsg}</div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="p-4 border-t border-[#222]">
        {!isConnected ? (
          <button
            onClick={connect}
            className="w-full py-3 rounded text-xs font-bold flex items-center justify-center gap-2 bg-[#111] border border-[#333] text-gray-300 hover:border-[#555] transition-all"
          >
            <Wallet className="w-3.5 h-3.5" /> CONNECT WALLET
          </button>
        ) : !isArbitrum ? (
          <button
            onClick={switchToArbitrum}
            className="w-full py-3 rounded text-xs font-bold flex items-center justify-center gap-2 bg-orange-500/10 border border-orange-500/40 text-orange-400 hover:bg-orange-500/20 transition-all"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> SWITCH TO ARBITRUM
          </button>
        ) : (
          <button
            onClick={handleTrade}
            disabled={status === 'approving' || status === 'trading' || !price || !marketOpen || col <= 0}
            className={`w-full py-3 rounded text-xs font-bold flex items-center justify-center gap-2 border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              direction === 'long'
                ? 'bg-green-500/15 border-green-500/50 text-green-400 hover:bg-green-500/25'
                : 'bg-red-500/15 border-red-500/50 text-red-400 hover:bg-red-500/25'
            }`}
          >
            {status === 'approving' || status === 'trading' ? (
              <><Loader className="w-3.5 h-3.5 animate-spin" />
              {status === 'approving' ? 'APPROVING USDC…' : 'CONFIRMING…'}</>
            ) : (
              <>{direction === 'long' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {direction === 'long' ? 'OPEN LONG' : 'OPEN SHORT'} · {lev}×</>
            )}
          </button>
        )}

        {isConnected && (
          <div className="mt-2 text-center text-[9px] text-gray-700">
            {address?.slice(0, 6)}…{address?.slice(-4)} · Arbitrum One
          </div>
        )}
      </div>
    </div>
  );
}

