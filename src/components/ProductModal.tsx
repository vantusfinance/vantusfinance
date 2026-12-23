import { useState } from 'react'
import { X, ArrowUpRight, Shield, Layers, Clock } from 'lucide-react'
import type { Product } from '../data/products'
import { TokenIcon, InkBadge } from './Icons'

interface ProductModalProps {
  product: Product | null
  onClose: () => void
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [tranche, setTranche] = useState<'senior' | 'junior'>('senior')
  const [amount, setAmount] = useState<string>('10000')

  if (!product) return null

  const numericAmount = Math.max(0, Number(amount.replace(/[^0-9.]/g, '')) || 0)
  const activeApy = tranche === 'senior' ? product.seniorApyNow : product.juniorApyNow
  const activeTicker = tranche === 'senior' ? product.seniorTicker : product.juniorTicker
  const projectedAnnual = numericAmount * (activeApy / 100)
  const projectedMonthly = projectedAnnual / 12

  const unitLabel = product.id === 'vtUSD' ? 'USDC' : product.id === 'vtETH' ? 'ETH' : 'kBTC'
  const formatValue = (val: number) =>
    product.id === 'vtUSD'
      ? `$${val.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
      : `${val.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${unitLabel}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
    >
      <div
        className="w-full max-w-xl rounded-md border border-[#0d0d0f]/15 bg-[#fcfbf9] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0d0d0f]/12 pb-4">
          <div className="flex items-center gap-3">
            <TokenIcon id={product.id} size={42} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0d0d0f]">
                  {product.name}
                </h3>
                <InkBadge />
              </div>
              <p className="text-sm text-[#66666c]">
                {product.subtitle} · Underlying: {product.underlying}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1.5 text-[#66666c] hover:bg-[#0d0d0f]/6 hover:text-[#0d0d0f]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tranche selector */}
        <div className="mt-5">
          <label className="text-xs font-medium uppercase tracking-wider text-[#66666c]">
            Select Tranche
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setTranche('senior')}
              className={`rounded-sm border p-3.5 text-left transition-colors ${
                tranche === 'senior'
                  ? 'border-[#5b3df5] bg-[#5b3df5]/6'
                  : 'border-[#0d0d0f]/14 bg-[#f4f3ef] hover:border-[#0d0d0f]/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#66666c]">Core</span>
                <span className="font-mono text-xs font-medium text-[#5b3df5]">
                  {product.seniorTicker}
                </span>
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#0d0d0f]">
                {product.seniorApyNow.toFixed(2)}%
              </div>
              <div className="mt-0.5 text-xs text-[#66666c]">Protected by Reserve + Boost</div>
            </button>

            <button
              type="button"
              onClick={() => setTranche('junior')}
              className={`rounded-sm border p-3.5 text-left transition-colors ${
                tranche === 'junior'
                  ? 'border-[#5b3df5] bg-[#5b3df5]/6'
                  : 'border-[#0d0d0f]/14 bg-[#f4f3ef] hover:border-[#0d0d0f]/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#66666c]">Boost</span>
                <span className="font-mono text-xs font-medium text-[#5b3df5]">
                  {product.juniorTicker}
                </span>
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#0d0d0f]">
                {product.juniorApyNow.toFixed(2)}%
              </div>
              <div className="mt-0.5 text-xs text-[#66666c]">Higher yield · First-loss after Reserve</div>
            </button>
          </div>
        </div>

        {/* Yield Simulator */}
        <div className="mt-5 rounded-sm border border-[#0d0d0f]/12 bg-[#f4f3ef] p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="sim-amount" className="text-xs font-medium text-[#66666c]">
              Simulate Deposit ({unitLabel})
            </label>
            <span className="font-mono text-xs text-[#66666c]">Mint 1:1 via {product.name}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="sim-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-sm border border-[#0d0d0f]/20 bg-[#fcfbf9] px-3 py-2 font-mono text-base text-[#0d0d0f] focus:border-[#5b3df5] focus:outline-none"
            />
            <span className="shrink-0 font-mono text-sm font-medium text-[#66666c]">
              {unitLabel}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#0d0d0f]/10 pt-3">
            <div>
              <div className="text-xs text-[#66666c]">Est. Monthly Yield ({activeTicker})</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[#0d0d0f]">
                +{formatValue(projectedMonthly)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#66666c]">Est. Annual Yield ({activeApy.toFixed(2)}%)</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[#5b3df5]">
                +{formatValue(projectedAnnual)}
              </div>
            </div>
          </div>
        </div>

        {/* Specs */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-sm bg-[#ecebe6] p-2.5">
            <div className="flex items-center gap-1 text-[#66666c]">
              <Shield className="h-3.5 w-3.5" /> Backing
            </div>
            <div className="mt-1 font-mono font-semibold text-[#0d0d0f]">{product.backingRatio}</div>
          </div>
          <div className="rounded-sm bg-[#ecebe6] p-2.5">
            <div className="flex items-center gap-1 text-[#66666c]">
              <Layers className="h-3.5 w-3.5" /> Buffer
            </div>
            <div className="mt-1 font-mono font-semibold text-[#0d0d0f]">
              {(product.reserveBufferPct + product.juniorBufferPct).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-sm bg-[#ecebe6] p-2.5">
            <div className="flex items-center gap-1 text-[#66666c]">
              <Clock className="h-3.5 w-3.5" /> Cooldown
            </div>
            <div className="mt-1 font-mono font-semibold text-[#0d0d0f]">
              {product.cooldownHours}h
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#66666c]">
            Indicative rates based on target Ink strategy mix. Variable APY.
          </p>
          <a
            href="#transparency"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#0d0d0f] px-4 py-2.5 text-sm font-medium text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
          >
            Inspect Onchain Backing
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}
