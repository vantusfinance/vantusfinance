<p align="center">
  <img src="public/brand/vantus-x-banner-simple.png" alt="Vantus — Structured Yield, Built for Ink" width="100%" />
</p>

<h1 align="center">Vantus Finance</h1>

<p align="center">
  <strong>Institutional Structured Tranche Yield Protocol, Native to Ink L2.</strong>
</p>

<p align="center">
  <a href="https://vantusfinance.app">Website</a> ·
  <a href="https://vantusfinance.app/#app">Launch dApp</a> ·
  <a href="https://vantusfinance.app/#app/quests">Testnet Quests</a> ·
  <a href="https://vantusfinance.app/#app/points">Points Leaderboard</a> ·
  <a href="https://docs.vantusfinance.app">Docs</a> ·
  <a href="https://x.com/Vantusfinance">X (@Vantusfinance)</a>
</p>

---

## Overview

**Vantus** brings institutional-grade structured yield to **Ink L2** with three 1:1 asset-backed product suites (`vtUSD`, `vtETH`, `vtBTC`) and two risk-adjusted ERC-4626 yield tranches:

| Layer | Tokens | Role | Loss Priority |
| :--- | :--- | :--- | :--- |
| **Base (1:1)** | `vtUSD`, `vtETH`, `vtBTC` | 1:1 asset-backed base token with cooldown redemptions | — |
| **Core Vault** | `svtUSD`, `svtETH`, `svtBTC` | Protected senior yield tranche | **Last** (protected by Reserve + Boost) |
| **Boost Vault** | `vtUSDx`, `vtETHx`, `vtBTCx` | Boosted yield tranche (~1.8x target yield weighting) | **Second** (after Reserve Fund) |
| **Reserve Fund** | Protocol-owned | First-loss capital buffer | **First** |

**Loss Waterfall:** `Reserve Fund → Boost Vault → Core Vault`

---

## Features

- **Multi-Asset Ink Sepolia Testnet (`763373`)**: Live on-chain faucets (`tUSDC`, `tWETH`, `tkBTC`), 1:1 base minting, Core & Boost ERC-4626 vault deposits, and 60-second cooldown redemptions.
- **Privy Authentication & Embedded Wallets**: Sign in via Email, Google, X, or external EVM wallets (MetaMask, Rabby, WalletConnect) with automatic EVM embedded wallets.
- **Testnet Quests & Early Tester Badge**: 6 on-chain verified quests across `vtUSD`, `vtETH`, and `vtBTC` unlocking Bronze, Silver, and Gold Pioneer badges.
- **Season 1 Points & Leaderboard**: Weighted Vantus Points (`1x` Base, `2x` Core, `3x` Boost), referral links (`+10%` bonus), and live leaderboard standings.
- **Ecosystem & Loop Simulator**: Target Ink L2 DeFi integrations catalog and interactive stacked APY / health factor calculator.
- **GitBook-Style Documentation**: Built-in docs served at [`docs.vantusfinance.app`](https://docs.vantusfinance.app).

---

## Deployed Contracts — Ink Sepolia Testnet (`Chain ID: 763373`)

Explorer: [`explorer-sepolia.inkonchain.com`](https://explorer-sepolia.inkonchain.com) · RPC: `https://rpc-gel-sepolia.inkonchain.com`

### `vtUSD` Suite
| Contract | Address |
| :--- | :--- |
| `MockTestnetUSDC` (`tUSDC` Faucet — 10,000/claim) | `0x817129a74A9311123479c2E1b0d245572F342D87` |
| `VantusBaseToken` (`vtUSD`) | `0xc2523B556A32058620B21e03cBf08cCEa5b8a930` |
| `VantusTrancheVault` (`svtUSD` · Core) | `0x2aeBF8bb90081BBa8A7b7111217135cC1dfc0198` |
| `VantusTrancheVault` (`vtUSDx` · Boost) | `0xBb02009B22A338310eF451cEea4B484E91690d17` |
| `VantusTrancheManager` | `0xA329469b1B3171418950BA3194D84E3Ed38EbeF8` |

### `vtETH` Suite
| Contract | Address |
| :--- | :--- |
| `MockTestnetToken` (`tWETH` Faucet — 5/claim) | `0x4F452476565e76d0C20936d07a64efEcCaa22732` |
| `VantusBaseToken` (`vtETH`) | `0x37Def6b96234D4F513B892C7d1c1347036abB62f` |
| `VantusTrancheVault` (`svtETH` · Core) | `0x7226fc53B4d19E3353c27D462ae2a26a9672AcaE` |
| `VantusTrancheVault` (`vtETHx` · Boost) | `0xAf612e9d21ED80e98686Ec34BfE504d712D8b7aE` |
| `VantusTrancheManager` | `0x3BEB2f120A821A9270eeED80b0BdFB31720CC092` |

### `vtBTC` Suite
| Contract | Address |
| :--- | :--- |
| `MockTestnetToken` (`tkBTC` Faucet — 0.25/claim) | `0x23D2B4ee97d696b7efCA23B6cdb4581378D57ebD` |
| `VantusBaseToken` (`vtBTC`) | `0x4a5A6e802b60ce71fed565Db8F86204e8DCE87d1` |
| `VantusTrancheVault` (`svtBTC` · Core) | `0xFad1c50c5568b687F4048d45DD943f8c4666bCdB` |
| `VantusTrancheVault` (`vtBTCx` · Boost) | `0xE6e3fe62C71C5c553255fEa83d77C0a17E102d3a` |
| `VantusTrancheManager` | `0x8d6cE5366ea363834A4a975a43D61Ada7Dc3Be69` |

---

## Repository Structure

```text
├── src/
│   ├── App.tsx                       # Institutional landing page & hash router
│   ├── main.tsx                      # PrivyProvider (Ink Sepolia & Ink Mainnet)
│   ├── components/
│   │   ├── DappView.tsx              # dApp shell & tab navigation
│   │   ├── TestnetPanel.tsx          # Live Ink Sepolia vaults, faucets & Quests/Badge
│   │   ├── PointsLeaderboardTab.tsx  # Season 1 Points, referral & leaderboard
│   │   ├── EcosystemTab.tsx          # DeFi integrations catalog & loop simulator
│   │   └── DocsView.tsx              # GitBook-style documentation portal
│   ├── hooks/useInkWallet.ts         # Privy wallet & Ink chain switching hook
│   └── lib/inkSepolia.ts             # viem clients, ABIs & on-chain contract helpers
├── contracts/
│   ├── src/                          # Solidity 0.8.28 tranche vaults & manager
│   ├── script/                       # Foundry deployment scripts for Ink & Ink Sepolia
│   └── test/                         # Foundry unit tests (loss waterfall & cooldown)
└── public/
    ├── brand/                        # Official Vantus × Ink brand assets
    └── logos/                        # Official token & chain icons
```

---

## Quick Start

### Frontend (React + Vite + TypeScript)
```bash
npm install --legacy-peer-deps
npm run dev
```

Build for production:
```bash
npm run build
```

### Smart Contracts (Foundry)
```bash
cd contracts
forge install
forge build
forge test -vv
```

---

## Disclaimer

The contracts listed above are deployed exclusively on **Ink Sepolia Testnet (`763373`)** for public testing. Non-testnet sandbox views, bridge previews, and ecosystem integration listings are indicative until Ink Mainnet audits and launch are complete.

## License

MIT
