import { useState } from 'react'
import {
  Sparkles,
  Layers,
  ArrowUpRight,
  Sliders,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { PRODUCTS, type Product } from '../data/products'
import {
  ECOSYSTEM_OPPORTUNITIES,
  type EcosystemCategory,
} from '../data/ecosystem'
import { ChainIcon, TrancheTokenIcon } from './Icons'

interface EcosystemTabProps {
  onSelectMint: (productId: Product['id'], tranche: 'base' | 'senior' | 'junior') => void
}

const CATEGORIES: Array<'All' | EcosystemCategory> = [
  'All',
  'Lending & Loop',
  'Liquidity Pool',
  'Fixed Yield',
]

const ASSETS: Array<'All' | Product['id']> = ['All', 'vtUSD', 'vtETH', 'vtBTC']

const BORROW_RATES: Record<Product['id'], number> = {
  vtUSD: 5.1,
  vtETH: 2.4,
  vtBTC: 1.4,
}

export function EcosystemTab({ onSelectMint }: EcosystemTabProps) {
  const [category, setCategory] = useState<'All' | EcosystemCategory>('All')
  const [asset, setAsset] = useState<'All' | Product['id']>('All')

  // Interactive Looping / Stacked Yield Simulator
  const [loopAsset, setLoopAsset] = useState<Product['id']>('vtUSD')
  const [collateralUsd, setCollateralUsd] = useState(10000)
  const [leverage, setLeverage] = useState(2.5)

  const loopProduct = PRODUCTS.find((p) => p.id === loopAsset) ?? PRODUCTS[0]
  const supplyApy = loopProduct.seniorApyNow
  const borrowApy = BORROW_RATES[loopAsset]
  const netStackedApy = supplyApy * leverage - borrowApy * (leverage - 1)
  const estAnnualUsd = (collateralUsd * netStackedApy) / 100
  const ltvPct = leverage <= 1 ? 0 : ((leverage - 1) / leverage) * 100
  const healthFactor = ltvPct <= 0 ? 9.99 : 88 / ltvPct

  const filtered = ECOSYSTEM_OPPORTUNITIES.filter((op) => {
    const matchCat = category === 'All' || op.category === category
    const matchAsset = asset === 'All' || op.productId === asset
    return matchCat && matchAsset
  })

  return (
    <div className="space-y-6">
      {/* KPI Header Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-[0_2px_10px_rgba(13,13,15,0.03)]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#66666c]">
            Ecosystem TVL
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-[#0d0d0f] sm:text-2xl">
            $18.40M
          </div>
          <div className="mt-0.5 text-[11px] text-[#007e7a]">Deployed across DeFi</div>
        </div>
        <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-[0_2px_10px_rgba(13,13,15,0.03)]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#66666c]">
            Integrations
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-[#0d0d0f] sm:text-2xl">
            {ECOSYSTEM_OPPORTUNITIES.length} Live
          </div>
          <div className="mt-0.5 text-[11px] text-[#5b3df5]">Ink L2 + Omnichain</div>
        </div>
        <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-[0_2px_10px_rgba(13,13,15,0.03)]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#66666c]">
            Max Stacked APY
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-[#5b3df5] sm:text-2xl">
            19.80%
          </div>
          <div className="mt-0.5 text-[11px] text-[#66666c]">Tydro svtUSD Loop</div>
        </div>
        <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-[0_2px_10px_rgba(13,13,15,0.03)]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#66666c]">
            Composability
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-[#0d0d0f] sm:text-2xl">
            ERC-4626
          </div>
          <div className="mt-0.5 text-[11px] text-[#66666c]">Native OFT + Vaults</div>
        </div>
      </div>

      {/* Interactive Loop / Stacked Yield Simulator */}
      <div className="rounded-xl border border-[#5b3df5]/25 bg-[#fcfbf9] p-5 shadow-[0_8px_28px_rgba(91,61,245,0.06)] sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#5b3df5]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5b3df5]">
              <Sliders className="h-3 w-3" />
              Stacked Yield &amp; Loop Simulator
            </div>
            <h2 className="mt-2 text-lg font-bold tracking-tight text-[#0d0d0f] sm:text-xl">
              Amplify Core Tranche Yield on Ink Lending
            </h2>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-[#0d0d0f]/10 bg-[#ecebe6] p-1">
            {PRODUCTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLoopAsset(p.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  loopAsset === p.id
                    ? 'bg-[#0d0d0f] text-[#f4f3ef] shadow-xs'
                    : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                }`}
              >
                <TrancheTokenIcon productId={p.id} kind="senior" size={16} />
                {p.seniorTicker}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#5c5c63]">Initial Collateral</span>
                <span className="font-mono font-bold text-[#0d0d0f]">
                  ${collateralUsd.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={250000}
                step={1000}
                value={collateralUsd}
                onChange={(e) => setCollateralUsd(Number(e.target.value))}
                className="mt-2 w-full accent-[#5b3df5]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#66666c]">
                <span>$1k</span>
                <span>$50k</span>
                <span>$100k</span>
                <span>$250k</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#5c5c63]">Loop Multiplier (Leverage)</span>
                <span className="font-mono font-bold text-[#5b3df5]">
                  {leverage.toFixed(1)}x ({ltvPct.toFixed(0)}% LTV)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={0.1}
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="mt-2 w-full accent-[#5b3df5]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#66666c]">
                <span>1.0x (No borrow)</span>
                <span>2.0x</span>
                <span>3.0x</span>
                <span>4.0x (Max)</span>
              </div>
            </div>
          </div>

          {/* Live Output */}
          <div className="flex flex-col justify-between rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-[#66666c]">Net Stacked APY</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-[#007e7a]">
                  {netStackedApy.toFixed(2)}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#66666c]">Est. Annual Yield</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-[#0d0d0f]">
                  +${Math.round(estAnnualUsd).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-[#0d0d0f]/10 pt-3 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#66666c]">Core Supply Yield</span>
                <span className="text-[#0d0d0f]">{supplyApy.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#66666c]">Est. Borrow APR</span>
                <span className="text-[#0d0d0f]">{borrowApy.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#66666c]">Health Factor</span>
                <span
                  className={`font-semibold ${
                    healthFactor >= 1.3
                      ? 'text-[#007e7a]'
                      : healthFactor >= 1.15
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {leverage <= 1 ? '∞ (Safe)' : `${healthFactor.toFixed(2)}`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectMint(loopAsset, 'senior')}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0d0d0f] py-2.5 text-xs font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
            >
              Mint {loopProduct.seniorTicker} to Start Looping
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-[#0d0d0f] text-[#f4f3ef]'
                  : 'border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] hover:text-[#0d0d0f]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {ASSETS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAsset(a)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                asset === a
                  ? 'bg-[#5b3df5] text-white'
                  : 'border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] hover:text-[#0d0d0f]'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Opportunity Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((op) => (
          <div
            key={op.id}
            className="flex flex-col justify-between rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 shadow-[0_2px_10px_rgba(13,13,15,0.04)] transition-all hover:border-[#5b3df5]/45 hover:shadow-[0_10px_28px_rgba(91,61,245,0.08)]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TrancheTokenIcon productId={op.productId} kind={op.tranche} size={38} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#0d0d0f]">{op.protocol}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#0d0d0f]/10 bg-[#f4f3ef] px-2 py-0.5 text-[10px] font-medium text-[#5c5c63]">
                        <ChainIcon chain={op.chainId} size={12} />
                        {op.chainLabel}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#5c5c63]">{op.poolName}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-xl font-bold text-[#007e7a]">
                    {op.totalApy.toFixed(1)}%
                  </div>
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#66666c]">
                    Est. Stacked APY
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#5c5c63]">{op.description}</p>

              {/* Yield breakdown + metadata */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-[#0d0d0f]/8 bg-[#f4f3ef] p-2.5 text-xs">
                <div>
                  <div className="text-[10px] text-[#66666c]">Base + Extra</div>
                  <div className="mt-0.5 font-mono font-semibold text-[#0d0d0f]">
                    {op.baseApy > 0 ? `${op.baseApy.toFixed(1)}%` : '0%'} +{' '}
                    <span className="text-[#5b3df5]">{op.extraApy.toFixed(1)}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#66666c]">Pool TVL</div>
                  <div className="mt-0.5 font-mono font-semibold text-[#0d0d0f]">{op.tvl}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#66666c]">Risk Tier</div>
                  <div
                    className={`mt-0.5 inline-flex items-center gap-1 font-semibold ${
                      op.riskTier === 'Low'
                        ? 'text-[#007e7a]'
                        : op.riskTier === 'Medium'
                        ? 'text-[#5b3df5]'
                        : 'text-amber-600'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {op.riskTier}
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {op.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1 rounded-md border border-[#0d0d0f]/8 bg-[#ecebe6]/60 px-2 py-0.5 text-[11px] text-[#4f4f56]"
                  >
                    <Sparkles className="h-2.5 w-2.5 text-[#5b3df5]" />
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0d0d0f]/8 pt-3.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#66666c]">
                <Layers className="h-3.5 w-3.5 text-[#5b3df5]" />
                Token: <strong className="text-[#0d0d0f]">{op.tokenTicker}</strong>
              </span>
              <button
                type="button"
                onClick={() => onSelectMint(op.productId, op.tranche)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d0d0f] px-3.5 py-2 text-xs font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
              >
                <Zap className="h-3.5 w-3.5" />
                Mint {op.tokenTicker}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div className="flex items-center justify-between rounded-xl border border-[#0d0d0f]/10 bg-[#ecebe6]/60 px-4 py-3 text-xs text-[#5c5c63]">
        <span className="inline-flex items-center gap-2">
          <TrendingUp className="h-4 w-4 shrink-0 text-[#5b3df5]" />
          Indicative DeFi composability targets for Ink L2 &amp; LayerZero OFT partners. Variable APY.
        </span>
      </div>
    </div>
  )
}
