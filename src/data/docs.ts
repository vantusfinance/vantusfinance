export interface DocSection {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
  table?: { headers: string[]; rows: string[][] }
  code?: { label: string; content: string }
  callout?: { title: string; body: string }
}

export interface DocPage {
  slug: string
  group: 'Overview' | 'Yield & Tranches' | 'Security' | 'Legal & Brand'
  title: string
  subtitle: string
  sections: DocSection[]
}

export const DOC_PAGES: DocPage[] = [
  {
    slug: 'overview',
    group: 'Overview',
    title: 'Vantus Overview',
    subtitle: 'Asset-denominated tranche yield products built natively on Ink L2.',
    sections: [
      {
        id: 'what-is-vantus',
        heading: 'What is Vantus Protocol?',
        paragraphs: [
          'Vantus Protocol provides asset-denominated yield through actively managed, market-neutral and overcollateralized strategies on Ink (Chain ID 57073).',
          'Each product family is organized around a single underlying asset and three ERC-20 / ERC-4626 token types that separate 1:1 liquidity from protected Core yield and amplified Boost yield.',
        ],
        table: {
          headers: ['Underlying (Ink)', 'Base (1:1)', 'Core Tranche', 'Boost Tranche'],
          rows: [
            ['USDC', 'vtUSD', 'svtUSD', 'vtUSDx'],
            ['ETH / WETH', 'vtETH', 'svtETH', 'vtETHx'],
            ['kBTC', 'vtBTC', 'svtBTC', 'vtBTCx'],
          ],
        },
      },
      {
        id: 'design-principles',
        heading: 'Protocol Design',
        paragraphs: [
          'Vantus separates strategy execution from tranche accounting so depositors can select their exact risk-return profile without manually managing hedges or collateral ratios.',
        ],
        bullets: [
          'Active Strategy Management: Capital rotates across Ink money markets, delta-neutral basis trades, and pegged liquidity pools within strict exposure caps.',
          'Three-Layer Protection: Protocol-owned Reserve Fund absorbs losses first, followed by Boost capital, shielding Core depositors.',
          'Onchain Verifiability: Every strategy wallet and ERC-4626 vault contract on Ink is public and reconciled weekly.',
        ],
      },
    ],
  },
  {
    slug: 'core-tokens',
    group: 'Overview',
    title: 'Core Tokens',
    subtitle: 'How Base, Core, and Boost tokens work together in each Vantus family.',
    sections: [
      {
        id: 'base-tokens',
        heading: 'vtAssets (Base Tokens)',
        paragraphs: [
          'Base tokens (vtUSD, vtETH, vtBTC) are minted 1:1 against their underlying asset on Ink. They do not accrue yield directly and serve as the canonical accounting unit and liquid collateral across Ink DeFi.',
        ],
      },
      {
        id: 'core-tokens',
        heading: 'svtAssets (Core Tranche)',
        paragraphs: [
          'Depositing Base tokens into the Core ERC-4626 vault mints svtAssets (svtUSD, svtETH, svtBTC). Yield accrues automatically via an increasing share price.',
          'Core holders sit at the bottom of the loss waterfall: both the Reserve Fund and the entire Boost tranche must be exhausted before Core principal is affected.',
        ],
      },
      {
        id: 'boost-tokens',
        heading: 'vtAssetX (Boost Tranche)',
        paragraphs: [
          'Boost tokens (vtUSDx, vtETHx, vtBTCx) receive an amplified allocation of net strategy yield (default 1.8x weight vs. Core) in exchange for absorbing strategy drawdowns immediately after the Reserve Fund.',
        ],
        callout: {
          title: 'Choosing between Core and Boost',
          body: 'Choose Core (svt*) for capital-preservation-first yield. Choose Boost (vt*x) if you want higher realized APY and accept second-loss exposure behind the Reserve Fund.',
        },
      },
    ],
  },
  {
    slug: 'using-vantus',
    group: 'Overview',
    title: 'Using Vantus Protocol',
    subtitle: 'Step-by-step guide to depositing, withdrawing, and bridging on Ink.',
    sections: [
      {
        id: 'deposit-flow',
        heading: 'Depositing on Ink',
        paragraphs: [
          'Open the Vantus dApp, connect an EVM wallet configured for Ink Mainnet (Chain ID 57073), select a product family (vtUSD, vtETH, or vtBTC), and choose Base, Core, or Boost output.',
        ],
        bullets: [
          'Approve the underlying ERC-20 (USDC, WETH, or kBTC) once.',
          'Mint 1:1 into Base or deposit directly into Core / Boost ERC-4626 vaults.',
          'Track real-time balances and estimated annual yield under the Portfolio tab.',
        ],
      },
      {
        id: 'withdraw-cooldown',
        heading: 'Withdrawals & Cooldown Queue',
        paragraphs: [
          'To unwind strategy positions cleanly without slippage, redemptions to underlying assets pass through a cooldown queue (24 hours for vtUSD / vtETH; 48 hours for vtBTC). Once elapsed, claim directly from the Withdraw tab.',
        ],
      },
    ],
  },
  {
    slug: 'yield-strategies',
    group: 'Yield & Tranches',
    title: 'Yield Strategies',
    subtitle: 'How Vantus generates adaptive, risk-controlled returns on Ink.',
    sections: [
      {
        id: 'strategy-mix',
        heading: 'Core Strategy Pillars',
        paragraphs: [
          'Capital is diversified across four primary strategy buckets, rebalanced as funding rates and lending spreads evolve:',
        ],
        bullets: [
          'Basis Trades (36%): Delta-neutral spot + perpetual funding capture hedged within ±0.5% tolerance.',
          'Lending Rate Arbitrage (32%): Overcollateralized Ink money markets (e.g. Tydro) with health-factor floor > 1.8x.',
          'Yield Trading (20%): Fixed-rate and PT/YT positioning across curated DeFi venues.',
          'Correlated Liquidity (12%): Concentrated liquidity exclusively on pegged pairs (USDC/vtUSD, kBTC/WBTC) on Ink DEXs.',
        ],
      },
    ],
  },
  {
    slug: 'layered-protection',
    group: 'Yield & Tranches',
    title: 'Layered Protection',
    subtitle: 'Exact loss-absorption order enforced onchain by VantusTrancheManager.',
    sections: [
      {
        id: 'waterfall',
        heading: 'Three-Layer Loss Waterfall',
        paragraphs: [
          'When a strategy drawdown is reported onchain via reportLoss(), VantusTrancheManager deterministically absorbs losses in strict priority order:',
        ],
        table: {
          headers: ['Priority', 'Layer', 'Target Buffer', 'Role'],
          rows: [
            ['01', 'Reserve Fund', '4.5% of TVL', 'Protocol-owned capital hit first before any user.'],
            ['02', 'Boost Tranche (vt*x)', '16.0% of TVL', 'Absorbs overflow after Reserve; earns 1.8x yield weight.'],
            ['03', 'Core Tranche (svt*)', '79.5% of TVL', 'Affected only if Reserve + Boost are fully depleted.'],
          ],
        },
        code: {
          label: 'VantusTrancheManager.sol — Loss Waterfall',
          content: `// 01: Reserve Fund absorbs first
if (reserveBalance > 0 && remaining > 0) {
    fromReserve = remaining > reserveBalance ? reserveBalance : remaining;
    reserveBalance -= fromReserve;
    baseToken.burnFromVault(address(this), fromReserve);
    remaining -= fromReserve;
}
// 02: Boost Tranche absorbs second
// 03: Core Tranche affected only if Reserve + Boost are exhausted`,
        },
      },
    ],
  },
  {
    slug: 'security',
    group: 'Security',
    title: 'Operational Security',
    subtitle: 'MPC custody, role separation, and 24/7 automated monitoring.',
    sections: [
      {
        id: 'custody-controls',
        heading: 'Defense in Depth',
        paragraphs: [
          'Vantus combines smart contract access controls (OpenZeppelin AccessControl + Pausable + ReentrancyGuard) with institutional MPC custody so no single key can move strategy funds.',
        ],
        bullets: [
          'Role Separation: DEFAULT_ADMIN_ROLE (multisig), CUSTODIAN_ROLE (MPC policy wallet), KEEPER_ROLE (NAV/yield distributor), and PAUSER_ROLE (emergency guardian).',
          'Whitelisted Destinations: Custody policies only allow transfers to audited Ink contracts and approved venues.',
          '24/7 Monitoring: Automated monitors track peg deviations, backing ratios, and anomalous vault flows.',
        ],
      },
    ],
  },
  {
    slug: 'audits',
    group: 'Security',
    title: 'Contract Audits',
    subtitle: 'Smart contract verification, test coverage, and audit schedule.',
    sections: [
      {
        id: 'audit-status',
        heading: 'Audit & Verification Status',
        paragraphs: [
          'All Vantus core contracts (VantusBaseToken, VantusTrancheVault, VantusTrancheManager) are built on OpenZeppelin Contracts v5.1.0 with full Foundry unit test coverage across minting, cooldown queues, amplified Boost yield distribution, and all three loss-waterfall tiers.',
        ],
        callout: {
          title: 'Pre-Mainnet Security Gate',
          body: 'Public third-party audit reports and formal invariant test suites are published here prior to lifting Ink mainnet vault deposit caps.',
        },
      },
    ],
  },
  {
    slug: 'contracts',
    group: 'Security',
    title: 'Ink Contract Addresses',
    subtitle: 'Canonical Ink L2 network parameters and reference contract addresses.',
    sections: [
      {
        id: 'ink-network',
        heading: 'Ink Network Parameters',
        paragraphs: [
          'Vantus settles natively on Ink, an OP Stack Superchain Layer 2.',
        ],
        table: {
          headers: ['Parameter', 'Ink Mainnet', 'Ink Sepolia (Testnet)'],
          rows: [
            ['Chain ID', '57073 (0xdef1)', '763373 (0xba5ed)'],
            ['RPC Endpoint', 'https://rpc-gel.inkonchain.com', 'https://rpc-gel-sepolia.inkonchain.com'],
            ['Block Explorer', 'explorer.inkonchain.com', 'explorer-sepolia.inkonchain.com'],
          ],
        },
      },
      {
        id: 'vault-contracts',
        heading: 'Reference Vault & Strategy Addresses',
        paragraphs: [
          'Verify all interactions against the published Ink addresses below:',
        ],
        table: {
          headers: ['Product', 'ERC-4626 Vault', 'Public Strategy Wallet'],
          rows: [
            ['vtUSD', '0x42009C8B…b8A21D09', '0x7a4E91cB…a39c5E12'],
            ['vtETH', '0x4200A14E…e5F93C41', '0x91dF20aE…f0A84B77'],
            ['vtBTC', '0x4200F72B…a7C68E55', '0x3cB845fA…8E74A903'],
          ],
        },
      },
    ],
  },
  {
    slug: 'risks',
    group: 'Legal & Brand',
    title: 'Risk Disclosures',
    subtitle: 'Key technical, market, and operational risks to evaluate before depositing.',
    sections: [
      {
        id: 'risk-categories',
        heading: 'Principal Risk Factors',
        paragraphs: [
          'No DeFi yield product is risk-free. While Vantus uses a Reserve Fund and Boost tranche to buffer Core depositors, extreme market events can exceed those buffers.',
        ],
        bullets: [
          'Smart Contract Risk: Bugs in Vantus contracts or integrated Ink protocols could result in loss of funds.',
          'Strategy & Counterparty Risk: Basis trade funding inversions or venue insolvency could cause drawdowns.',
          'Liquidity & Cooldown Risk: Redemptions require waiting for the configured cooldown period (24h–48h).',
        ],
      },
    ],
  },
  {
    slug: 'brand-kit',
    group: 'Legal & Brand',
    title: 'Brand Kit',
    subtitle: 'Official Vantus wordmark, colors, and typography tokens.',
    sections: [
      {
        id: 'brand-palette',
        heading: 'Color Palette & Typography',
        paragraphs: [
          'Vantus uses a warm editorial paper light theme paired with deep charcoal dark sections and Ink Violet accents.',
        ],
        table: {
          headers: ['Token', 'Hex', 'Usage'],
          rows: [
            ['Ink Violet (Primary Accent)', '#5b3df5', 'CTAs, Boost APY highlights, Ink accents'],
            ['Alabaster Fog (Light BG)', '#f4f3ef', 'Primary editorial light surface'],
            ['Warm Sand (Alt BG)', '#e0dacb', 'Strategy & editorial alternating sections'],
            ['Obsidian Night (Dark BG)', '#1b1b1e', 'Layered Protection & Transparency sections'],
          ],
        },
      },
    ],
  },
]
