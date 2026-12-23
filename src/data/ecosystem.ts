import type { Product } from './products'

export type EcosystemCategory = 'Lending & Loop' | 'Liquidity Pool' | 'Fixed Yield'

export interface EcosystemOpportunity {
  id: string
  protocol: string
  poolName: string
  category: EcosystemCategory
  chainId: string
  chainLabel: string
  productId: Product['id']
  tranche: 'base' | 'senior' | 'junior'
  tokenTicker: string
  baseApy: number
  extraApy: number
  totalApy: number
  tvl: string
  maxLtv?: number
  maxLoop?: number
  riskTier: 'Low' | 'Medium' | 'Elevated'
  description: string
  highlights: string[]
  status: 'Target on Ink' | 'Omnichain'
}

export const ECOSYSTEM_OPPORTUNITIES: EcosystemOpportunity[] = [
  {
    id: 'tydro-svtusd-loop',
    protocol: 'Tydro Lending',
    poolName: 'svtUSD / USDC Collateral Loop',
    category: 'Lending & Loop',
    chainId: 'ink',
    chainLabel: 'Ink L2',
    productId: 'vtUSD',
    tranche: 'senior',
    tokenTicker: 'svtUSD',
    baseApy: 8.42,
    extraApy: 11.38,
    totalApy: 19.8,
    tvl: '$6.42M',
    maxLtv: 88,
    maxLoop: 4.0,
    riskTier: 'Medium',
    description:
      'Supply protected Core tranche svtUSD as collateral on Tydro, borrow USDC below vault yield, and loop for leveraged stablecoin returns.',
    highlights: ['Up to 88% LTV', 'Native Ink liquidity', 'Auto-compounding collateral'],
    status: 'Target on Ink',
  },
  {
    id: 'velodrome-vtusd-usdc',
    protocol: 'Velodrome Slipstream',
    poolName: 'vtUSD / USDC Concentrated LP',
    category: 'Liquidity Pool',
    chainId: 'ink',
    chainLabel: 'Ink L2',
    productId: 'vtUSD',
    tranche: 'base',
    tokenTicker: 'vtUSD',
    baseApy: 0,
    extraApy: 12.4,
    totalApy: 12.4,
    tvl: '$4.15M',
    riskTier: 'Low',
    description:
      'Provide tight-range stable liquidity for vtUSD on Ink’s primary Superchain DEX to capture swap fees and VELO gauge emissions.',
    highlights: ['1 bps tick spacing', 'VELO gauge rewards', 'Minimal impermanent loss'],
    status: 'Target on Ink',
  },
  {
    id: 'pendle-svtusd-pt',
    protocol: 'Pendle Finance',
    poolName: 'PT-svtUSD Fixed Yield Vault',
    category: 'Fixed Yield',
    chainId: 'ethereum',
    chainLabel: 'Ethereum / Ink',
    productId: 'vtUSD',
    tranche: 'senior',
    tokenTicker: 'svtUSD',
    baseApy: 8.42,
    extraApy: 3.18,
    totalApy: 11.6,
    tvl: '$3.20M',
    riskTier: 'Low',
    description:
      'Lock in a predictable fixed APR with Principal Tokens (PT-svtUSD) or trade leveraged Core yield upside via Yield Tokens (YT-svtUSD).',
    highlights: ['Fixed rate until maturity', 'Zero liquidation risk', '1-click zap via OFT'],
    status: 'Omnichain',
  },
  {
    id: 'spectra-vtusdx-fixed',
    protocol: 'Spectra Protocol',
    poolName: 'PT-vtUSDx Boost Fixed Rate',
    category: 'Fixed Yield',
    chainId: 'base',
    chainLabel: 'Base / Ink',
    productId: 'vtUSD',
    tranche: 'junior',
    tokenTicker: 'vtUSDx',
    baseApy: 15.85,
    extraApy: 2.55,
    totalApy: 18.4,
    tvl: '$1.48M',
    riskTier: 'Elevated',
    description:
      'Tokenize Boost tranche vtUSDx into fixed-rate Principal Tokens or earn swap fees + incentives in the Spectra curve pool.',
    highlights: ['High fixed USD rate', 'Permissionless pool', 'Boost tranche exposure'],
    status: 'Omnichain',
  },
  {
    id: 'velodrome-svteth-weth',
    protocol: 'Velodrome Slipstream',
    poolName: 'svtETH / WETH Correlated LP',
    category: 'Liquidity Pool',
    chainId: 'ink',
    chainLabel: 'Ink L2',
    productId: 'vtETH',
    tranche: 'senior',
    tokenTicker: 'svtETH',
    baseApy: 4.88,
    extraApy: 4.32,
    totalApy: 9.2,
    tvl: '$1.85M',
    riskTier: 'Low',
    description:
      'Earn stacked ETH yield by pairing yield-bearing svtETH with native WETH on Ink Slipstream — combining Core staking yield with DEX fees.',
    highlights: ['ETH-correlated pair', 'Native Ink gas <$0.001', 'Stacked Core + LP fees'],
    status: 'Target on Ink',
  },
  {
    id: 'morpho-svtbtc-kbtc',
    protocol: 'Morpho Blue',
    poolName: 'svtBTC / kBTC Isolated Market',
    category: 'Lending & Loop',
    chainId: 'ink',
    chainLabel: 'Ink L2',
    productId: 'vtBTC',
    tranche: 'senior',
    tokenTicker: 'svtBTC',
    baseApy: 2.94,
    extraApy: 3.86,
    totalApy: 6.8,
    tvl: '$1.30M',
    maxLtv: 86,
    maxLoop: 3.5,
    riskTier: 'Medium',
    description:
      'Use Core tranche svtBTC as isolated collateral against Kraken kBTC to borrow BTC liquidity or amplify BTC-denominated yield.',
    highlights: ['Isolated risk parameters', 'kBTC native pair', 'Up to 86% LLTV'],
    status: 'Target on Ink',
  },
]
