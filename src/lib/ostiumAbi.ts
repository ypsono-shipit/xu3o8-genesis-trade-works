export const TRADING_ABI = [
  {
    inputs: [
      {
        components: [
          { internalType: 'uint256', name: 'collateral', type: 'uint256' },
          { internalType: 'uint192', name: 'openPrice', type: 'uint192' },
          { internalType: 'uint192', name: 'tp', type: 'uint192' },
          { internalType: 'uint192', name: 'sl', type: 'uint192' },
          { internalType: 'address', name: 'trader', type: 'address' },
          { internalType: 'uint32', name: 'leverage', type: 'uint32' },
          { internalType: 'uint16', name: 'pairIndex', type: 'uint16' },
          { internalType: 'uint8', name: 'index', type: 'uint8' },
          { internalType: 'bool', name: 'buy', type: 'bool' },
        ],
        internalType: 'struct IOstiumTradingStorage.Trade',
        name: 't',
        type: 'tuple',
      },
      {
        components: [
          { internalType: 'address', name: 'builder', type: 'address' },
          { internalType: 'uint32', name: 'builderFee', type: 'uint32' },
        ],
        internalType: 'struct IOstiumTradingStorage.BuilderFee',
        name: 'bf',
        type: 'tuple',
      },
      { internalType: 'uint8', name: 'orderType', type: 'uint8' },
      { internalType: 'uint256', name: 'slippageP', type: 'uint256' },
    ],
    name: 'openTrade',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint16', name: 'pairIndex', type: 'uint16' },
      { internalType: 'uint8', name: 'index', type: 'uint8' },
      { internalType: 'uint16', name: 'closePercentage', type: 'uint16' },
      { internalType: 'uint192', name: 'marketPrice', type: 'uint192' },
      { internalType: 'uint32', name: 'slippageP', type: 'uint32' },
    ],
    name: 'closeTradeMarket',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const USDC_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'owner', type: 'address' },
      { internalType: 'address', name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'spender', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

// Ostium contract addresses on Arbitrum One
export const CONTRACTS = {
  trading:        '0x6D0bA1f9996DBD8885827e1b2e8f6593e7702411' as `0x${string}`,
  tradingStorage: '0xcCd5891083A8acD2074690F65d3024E7D13d66E7' as `0x${string}`,
  usdc:           '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' as `0x${string}`,
};

// Pair indices on Ostium (from subgraph)
export const PAIR_INDEX: Record<string, number> = {
  URA: 52,
  XAU: 5,
  XAG: 8,
  XPD: 28,
  XPT: 29,
  XCU: 6,   // HG (copper) on Ostium
  WTI: 7,   // CL (crude oil) on Ostium
};

// Ostium asset symbol for price API
export const OSTIUM_SYMBOL: Record<string, string> = {
  URA: 'URA',
  XAU: 'XAU',
  XAG: 'XAG',
  XPD: 'XPD',
  XPT: 'XPT',
  XCU: 'HG',
  WTI: 'CL',
};

// Builder fee config — edit BUILDER_ADDRESS to your wallet
export const BUILDER_ADDRESS = '0x6d76cbD9762FC415f9d679BC557D6fFb9F46583b' as `0x${string}`;
export const BUILDER_FEE_BPS = 100000; // 0.1% — matches SDK: convert_to_scaled_integer(0.1, precision=4, scale=6) = 100000

export const PRECISION_6 = 1_000_000n;
export const PRECISION_9 = 1_000_000_000n;
