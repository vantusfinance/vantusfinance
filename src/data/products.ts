export interface ProductHolding {
  venue: string
  strategy: string
  allocationPct: number
  chain: string
}

export interface Product {
  id: 'vtUSD' | 'vtETH' | 'vtBTC'
  name: string
  subtitle: string
  underlying: string
  seniorTicker: string
  juniorTicker: string
  seniorApyAvg: number
  seniorApyNow: number
  juniorApyAvg: number
  juniorApyNow: number
  tvlUsd: string
  tvlNumeric: number
  backingRatio: string
  reserveBufferPct: number
  juniorBufferPct: number
  cooldownHours: number
  networks: string[]
  accent: string
  strategyWallet: string
  vaultContract: string
  lastValuation: string
  holdings: ProductHolding[]
}

export const PRODUCTS: Product[] = [
  {
    id: 'vtUSD',
    name: 'vtUSD',
    subtitle: 'USD-denominated yield',
    underlying: 'USDC on Ink',
    seniorTicker: 'svtUSD',
    juniorTicker: 'vtUSDx',
    seniorApyAvg: 9.8,
    seniorApyNow: 8.42,
    juniorApyAvg: 17.6,
    juniorApyNow: 15.85,
    tvlUsd: '$26.4M',
    tvlNumeric: 26_400_000,
    backingRatio: '101.8%',
    reserveBufferPct: 4.5,
    juniorBufferPct: 16.0,
    cooldownHours: 24,
    networks: ['Ink', 'Ethereum', 'Base'],
    accent: '#5b3df5',
    strategyWallet: '0x7a4E91cB28f4d0A613e5C9B2E04F82D1a39c5E12',
    vaultContract: '0x42009C8B14aE7F3108d5B229a0E6c1F4b8A21D09',
    lastValuation: 'Weekly NAV · Verified',
    holdings: [
      { venue: 'Tydro Lending', strategy: 'Overcollateralized USDC Supply', allocationPct: 38, chain: 'Ink' },
      { venue: 'Delta-Neutral Basis', strategy: 'Spot / Perp Funding Arbitrage', allocationPct: 34, chain: 'Ink / CEX MPC' },
      { venue: 'Velodrome Slipstream', strategy: 'Stablecoin Range Liquidity', allocationPct: 18, chain: 'Ink' },
      { venue: 'Protocol Reserve', strategy: 'Liquid USDC Redemption Buffer', allocationPct: 10, chain: 'Ink' },
    ],
  },
  {
    id: 'vtETH',
    name: 'vtETH',
    subtitle: 'ETH-denominated yield',
    underlying: 'ETH / WETH on Ink',
    seniorTicker: 'svtETH',
    juniorTicker: 'vtETHx',
    seniorApyAvg: 5.2,
    seniorApyNow: 4.88,
    juniorApyAvg: 9.1,
    juniorApyNow: 8.64,
    tvlUsd: '$11.2M',
    tvlNumeric: 11_200_000,
    backingRatio: '101.5%',
    reserveBufferPct: 4.0,
    juniorBufferPct: 15.0,
    cooldownHours: 24,
    networks: ['Ink', 'Ethereum'],
    accent: '#3b82f6',
    strategyWallet: '0x91dF20aE54bC89E102f7a3D8B61c4E29f0A84B77',
    vaultContract: '0x4200A14E87cD2F0951b6E443C18a7D20e5F93C41',
    lastValuation: 'Weekly NAV · Verified',
    holdings: [
      { venue: 'Tydro Markets', strategy: 'ETH / LST Rate Arbitrage', allocationPct: 42, chain: 'Ink' },
      { venue: 'Velodrome ETH Pools', strategy: 'Correlated LST/ETH Liquidity', allocationPct: 31, chain: 'Ink' },
      { venue: 'Morpho Vaults', strategy: 'Curated WETH Lending', allocationPct: 17, chain: 'Ethereum / Ink' },
      { venue: 'Protocol Reserve', strategy: 'Instant WETH Liquidity Buffer', allocationPct: 10, chain: 'Ink' },
    ],
  },
  {
    id: 'vtBTC',
    name: 'vtBTC',
    subtitle: 'BTC-denominated yield',
    underlying: 'kBTC on Ink',
    seniorTicker: 'svtBTC',
    juniorTicker: 'vtBTCx',
    seniorApyAvg: 3.1,
    seniorApyNow: 2.94,
    juniorApyAvg: 4.9,
    juniorApyNow: 4.62,
    tvlUsd: '$5.25M',
    tvlNumeric: 5_250_000,
    backingRatio: '101.4%',
    reserveBufferPct: 5.0,
    juniorBufferPct: 18.0,
    cooldownHours: 48,
    networks: ['Ink', 'Ethereum'],
    accent: '#d97706',
    strategyWallet: '0x3cB845fA19eD72C408a6B19E53f2D01c8E74A903',
    vaultContract: '0x4200F72B31dE9A6044c2B815D09f3E12a7C68E55',
    lastValuation: 'Weekly NAV · Verified',
    holdings: [
      { venue: 'kBTC Money Markets', strategy: 'Institutional kBTC Lending', allocationPct: 46, chain: 'Ink' },
      { venue: 'BTC Basis Desk', strategy: 'Market-Neutral Perp Carry', allocationPct: 29, chain: 'MPC Custody' },
      { venue: 'Velodrome kBTC/WBTC', strategy: 'Pegged BTC Liquidity', allocationPct: 15, chain: 'Ink' },
      { venue: 'Protocol Reserve', strategy: 'Liquid kBTC Buffer', allocationPct: 10, chain: 'Ink' },
    ],
  },
]

export const INTEGRATIONS = [
  'Ink Network',
  'Velodrome',
  'Tydro',
  'Kraken kBTC',
  'LayerZero',
  'Morpho',
  'Curve',
  'Reserve',
  'Aave',
  'Pyth Oracle',
]

export const STRATEGIES = [
  {
    id: 'basis',
    name: 'Basis trades',
    share: 36,
    summary: 'Market-neutral spot and perpetual funding capture hedged across institutional venues with strict leverage caps.',
    riskControl: 'Delta-neutral within ±0.5% tolerance; automated deleveraging triggers.',
  },
  {
    id: 'lending',
    name: 'Lending rate arbitrage',
    share: 32,
    summary: 'Dynamic allocation across overcollateralized Ink money markets to capture supply/borrow rate spreads.',
    riskControl: 'Health-factor floor > 1.8x with continuous onchain liquidation monitors.',
  },
  {
    id: 'yield',
    name: 'Yield trading',
    share: 20,
    summary: 'Fixed-rate and principal/yield token positioning across blue-chip DeFi protocols as rate curves shift.',
    riskControl: 'Maturity-matched exposure capped at 25% of vault TVL.',
  },
  {
    id: 'liquidity',
    name: 'Correlated liquidity',
    share: 12,
    summary: 'Concentrated liquidity on pegged pairs (USDC/vtUSD, kBTC/WBTC) on Ink DEXs for fee generation and peg depth.',
    riskControl: 'Pegged-asset pairs only; zero unhedged directional impermanent loss.',
  },
]
