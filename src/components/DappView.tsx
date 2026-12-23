import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowDownUp,
  ArrowUpRight,
  Wallet,
  CheckCircle2,
  Clock,
  Shield,
  Layers,
  Globe,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  Activity,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  Search,
} from 'lucide-react'
import { PRODUCTS, type Product } from '../data/products'
import {
  VantusLogo,
  TokenIcon,
  InkBadge,
  UnderlyingIcon,
  TrancheTokenIcon,
  ChainIcon,
  SUPPORTED_CHAINS,
  XLogoIcon,
  GitHubLogoIcon,
} from './Icons'
import { useInkWallet } from '../hooks/useInkWallet'
import { EcosystemTab } from './EcosystemTab'
import { TestnetPanel } from './TestnetPanel'
import { PointsLeaderboardTab } from './PointsLeaderboardTab'
import { ProfileMenu } from './ProfileMenu'

export type DappTab =
  | 'testnet'
  | 'points'
  | 'deposit'
  | 'withdraw'
  | 'bridge'
  | 'ecosystem'
  | 'portfolio'
  | 'transparency'
type Tab = DappTab
type OutputType = 'base' | 'senior' | 'junior'

interface Balances {
  USDC: number
  ETH: number
  kBTC: number
  vtUSD: number
  svtUSD: number
  vtUSDx: number
  vtETH: number
  svtETH: number
  vtETHx: number
  vtBTC: number
  svtBTC: number
  vtBTCx: number
}

interface CooldownItem {
  id: string
  productId: Product['id']
  sourceTicker: string
  underlyingSymbol: 'USDC' | 'ETH' | 'kBTC'
  amount: number
  unlockAt: number
  claimed: boolean
}

interface TxRecord {
  id: string
  action: string
  detail: string
  timestamp: string
}

const DEFAULT_BALANCES: Balances = {
  USDC: 25000,
  ETH: 8.5,
  kBTC: 0.45,
  vtUSD: 0,
  svtUSD: 5000,
  vtUSDx: 1500,
  vtETH: 0,
  svtETH: 0,
  vtETHx: 0,
  vtBTC: 0,
  svtBTC: 0,
  vtBTCx: 0,
}

const ASSET_PRICES: Record<'USDC' | 'ETH' | 'kBTC', number> = {
  USDC: 1,
  ETH: 3250,
  kBTC: 94000,
}

const UNDERLYING_MAP: Record<Product['id'], 'USDC' | 'ETH' | 'kBTC'> = {
  vtUSD: 'USDC',
  vtETH: 'ETH',
  vtBTC: 'kBTC',
}

const APY_HISTORY: Record<Product['id'], { senior: number[]; junior: number[] }> = {
  vtUSD: {
    senior: [7.9, 8.1, 8.4, 8.2, 8.6, 8.5, 8.9, 8.7, 8.42],
    junior: [14.6, 15.1, 15.9, 15.4, 16.4, 16.0, 16.8, 16.2, 15.85],
  },
  vtETH: {
    senior: [4.4, 4.6, 4.5, 4.8, 5.0, 4.9, 5.1, 4.95, 4.88],
    junior: [7.9, 8.2, 8.1, 8.5, 8.9, 8.7, 9.0, 8.8, 8.64],
  },
  vtBTC: {
    senior: [2.6, 2.7, 2.8, 2.75, 2.9, 3.0, 2.98, 2.92, 2.94],
    junior: [4.1, 4.3, 4.4, 4.35, 4.6, 4.75, 4.7, 4.65, 4.62],
  },
}

interface DappViewProps {
  initialProduct?: Product['id']
  initialTab?: DappTab
  scrollToQuests?: boolean
  onExit: () => void
}

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const coords = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * 56 + 2
      const y = 18 - ((v - min) / range) * 14
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg viewBox="0 0 60 20" className="h-5 w-14 overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  )
}

function LightApyChart({ product }: { product: Product }) {
  const series = APY_HISTORY[product.id]
  const all = [...series.senior, ...series.junior]
  const min = Math.min(...all) * 0.85
  const max = Math.max(...all) * 1.08
  const range = max - min || 1

  const toCoords = (vals: number[]) =>
    vals.map((v, i) => ({
      x: (i / (vals.length - 1)) * 280 + 10,
      y: 92 - ((v - min) / range) * 76,
    }))

  const seniorPts = toCoords(series.senior)
  const juniorPts = toCoords(series.junior)
  const toLine = (pts: { x: number; y: number }[]) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const toArea = (pts: { x: number; y: number }[]) =>
    `M ${pts[0].x},${pts[0].y} ` +
    pts
      .slice(1)
      .map((p) => `L ${p.x},${p.y}`)
      .join(' ') +
    ` L ${pts[pts.length - 1].x},100 L ${pts[0].x},100 Z`

  return (
    <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 shadow-[0_2px_10px_rgba(13,13,15,0.04)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#66666c]">
            <TrendingUp className="h-3.5 w-3.5 text-[#5b3df5]" />
            30D APY History
          </div>
          <div className="mt-0.5 text-[11px] text-[#66666c]">
            {product.seniorTicker} vs {product.juniorTicker} live strategy yield
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[#007e7a]">
            <span className="h-2 w-2 rounded-full bg-[#007e7a]" />
            {product.seniorApyNow.toFixed(2)}%
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#5b3df5]">
            <span className="h-2 w-2 rounded-full bg-[#5b3df5]" />
            {product.juniorApyNow.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="mt-3.5">
        <svg viewBox="0 0 300 106" className="h-28 w-full overflow-visible">
          <defs>
            <linearGradient id={`lightJunior-${product.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b3df5" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#5b3df5" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id={`lightSenior-${product.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#007e7a" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#007e7a" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[22, 50, 78].map((y) => (
            <line
              key={y}
              x1="10"
              y1={y}
              x2="290"
              y2={y}
              stroke="rgba(13,13,15,0.08)"
              strokeDasharray="3 3"
            />
          ))}

          <path d={toArea(juniorPts)} fill={`url(#lightJunior-${product.id})`} />
          <path d={toArea(seniorPts)} fill={`url(#lightSenior-${product.id})`} />

          <polyline
            fill="none"
            stroke="#5b3df5"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toLine(juniorPts)}
          />
          <polyline
            fill="none"
            stroke="#007e7a"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toLine(seniorPts)}
          />

          <circle
            cx={juniorPts[juniorPts.length - 1].x}
            cy={juniorPts[juniorPts.length - 1].y}
            r="3.8"
            fill="#5b3df5"
            stroke="#fcfbf9"
            strokeWidth="1.6"
          />
          <circle
            cx={seniorPts[seniorPts.length - 1].x}
            cy={seniorPts[seniorPts.length - 1].y}
            r="3.8"
            fill="#007e7a"
            stroke="#fcfbf9"
            strokeWidth="1.6"
          />
        </svg>
        <div className="mt-1 flex justify-between px-2 font-mono text-[10px] text-[#66666c]">
          <span>30d ago</span>
          <span>15d ago</span>
          <span>Today</span>
        </div>
      </div>
    </div>
  )
}

function ChainPicker({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (chain: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const current = SUPPORTED_CHAINS.find((c) => c.id === value) ?? SUPPORTED_CHAINS[0]
  const filtered = SUPPORTED_CHAINS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.tag.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="relative">
      <label className="text-xs text-[#66666c]">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-1 flex w-full items-center justify-between gap-2 rounded-sm border border-[#0d0d0f]/18 bg-[#f4f3ef] px-3 py-2.5 text-left transition-colors hover:border-[#5b3df5]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ChainIcon chain={current.id} size={22} />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[#0d0d0f]">{current.name}</div>
            <div className="truncate font-mono text-[10px] text-[#66666c]">{current.tag}</div>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#66666c] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-md border border-[#0d0d0f]/16 bg-[#fcfbf9] p-2 shadow-xl">
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66666c]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 16 chains…"
                className="w-full rounded-sm border border-[#0d0d0f]/14 bg-[#f4f3ef] py-1.5 pl-8 pr-2.5 text-xs focus:border-[#5b3df5] focus:outline-none"
              />
            </div>
            <div className="max-h-56 overflow-y-auto space-y-0.5">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onChange(c.id)
                    setOpen(false)
                    setQuery('')
                  }}
                  className={`flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs transition-colors ${
                    c.id === value
                      ? 'bg-[#5b3df5]/10 text-[#0d0d0f] font-semibold'
                      : 'hover:bg-[#f4f3ef] text-[#0d0d0f]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <ChainIcon chain={c.id} size={20} />
                    <span>
                      <span className="block font-medium">{c.name}</span>
                      <span className="block font-mono text-[10px] text-[#66666c]">{c.tag}</span>
                    </span>
                  </span>
                  {c.id === value && <Check className="h-3.5 w-3.5 text-[#5b3df5]" />}
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="py-4 text-center text-xs text-[#66666c]">No matching chain</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function DappView({
  initialProduct = 'vtUSD',
  initialTab = 'testnet',
  scrollToQuests = false,
  onExit,
}: DappViewProps) {
  const wallet = useInkWallet()
  const [tab, setTab] = useState<Tab>(initialTab)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (scrollToQuests && tab === 'testnet') {
      const id = setTimeout(() => {
        document.getElementById('testnet-quests')?.scrollIntoView({ behavior: 'smooth' })
      }, 150)
      return () => clearTimeout(id)
    }
  }, [scrollToQuests, tab])
  const [productId, setProductId] = useState<Product['id']>(initialProduct)
  const [outputType, setOutputType] = useState<OutputType>('senior')
  const [amountInput, setAmountInput] = useState('1000')
  const [withdrawSource, setWithdrawSource] = useState<OutputType>('senior')
  const [withdrawInput, setWithdrawInput] = useState('')
  const [bridgeFrom, setBridgeFrom] = useState('Ink')
  const [bridgeTo, setBridgeTo] = useState('Ethereum')
  const [bridgeTokenKind, setBridgeTokenKind] = useState<OutputType>('senior')
  const [bridgeAmount, setBridgeAmount] = useState('')
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const [balances, setBalances] = useState<Balances>(() => {
    try {
      const saved = localStorage.getItem('vantus_balances_v1')
      return saved ? { ...DEFAULT_BALANCES, ...JSON.parse(saved) } : DEFAULT_BALANCES
    } catch {
      return DEFAULT_BALANCES
    }
  })

  const [cooldowns, setCooldowns] = useState<CooldownItem[]>(() => {
    try {
      const saved = localStorage.getItem('vantus_cooldowns_v1')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [history, setHistory] = useState<TxRecord[]>(() => {
    try {
      const saved = localStorage.getItem('vantus_history_v1')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('vantus_balances_v1', JSON.stringify(balances))
  }, [balances])

  useEffect(() => {
    localStorage.setItem('vantus_cooldowns_v1', JSON.stringify(cooldowns))
  }, [cooldowns])

  useEffect(() => {
    localStorage.setItem('vantus_history_v1', JSON.stringify(history))
  }, [history])

  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0]
  const underlying = UNDERLYING_MAP[product.id]
  const assetPrice = ASSET_PRICES[underlying]

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3200)
  }

  const copyAddress = (addr: string) => {
    navigator.clipboard?.writeText(addr)
    setCopiedAddr(addr)
    showToast('Address copied to clipboard')
    setTimeout(() => setCopiedAddr(null), 1800)
  }

  const pushHistory = (action: string, detail: string) => {
    const rec: TxRecord = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      action,
      detail,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setHistory((prev) => [rec, ...prev].slice(0, 12))
  }

  const getTokenKey = (p: Product, kind: OutputType): keyof Balances => {
    if (kind === 'base') return p.id
    if (kind === 'senior') return p.seniorTicker as keyof Balances
    return p.juniorTicker as keyof Balances
  }

  const depositAmt = Math.max(0, Number(amountInput) || 0)
  const underlyingBal = balances[underlying]
  const outKey = getTokenKey(product, outputType)
  const outApy =
    outputType === 'base'
      ? 0
      : outputType === 'senior'
        ? product.seniorApyNow
        : product.juniorApyNow

  const handleDeposit = () => {
    if (depositAmt <= 0) return showToast('Enter a valid amount.')
    if (depositAmt > underlyingBal) return showToast(`Insufficient ${underlying} balance.`)

    setBalances((prev) => ({
      ...prev,
      [underlying]: Number((prev[underlying] - depositAmt).toFixed(6)),
      [outKey]: Number((prev[outKey] + depositAmt).toFixed(6)),
    }))
    pushHistory('Deposit', `${depositAmt} ${underlying} → ${depositAmt} ${outKey} on Ink`)
    showToast(`Deposited ${depositAmt} ${underlying} → received ${depositAmt} ${outKey}`)
    setAmountInput('')
  }

  const withdrawKey = getTokenKey(product, withdrawSource)
  const withdrawBal = balances[withdrawKey]
  const withdrawAmt = Math.max(0, Number(withdrawInput) || 0)

  const handleRequestWithdraw = () => {
    if (withdrawAmt <= 0) return showToast('Enter a valid withdraw amount.')
    if (withdrawAmt > withdrawBal) return showToast(`Insufficient ${withdrawKey} balance.`)

    setBalances((prev) => ({
      ...prev,
      [withdrawKey]: Number((prev[withdrawKey] - withdrawAmt).toFixed(6)),
    }))
    const item: CooldownItem = {
      id: `req-${Date.now()}`,
      productId: product.id,
      sourceTicker: String(withdrawKey),
      underlyingSymbol: underlying,
      amount: withdrawAmt,
      unlockAt: Date.now() + product.cooldownHours * 3600 * 1000,
      claimed: false,
    }
    setCooldowns((prev) => [item, ...prev])
    pushHistory('Withdraw Queued', `${withdrawAmt} ${withdrawKey} (${product.cooldownHours}h cooldown)`)
    showToast(`Cooldown started for ${withdrawAmt} ${withdrawKey} (${product.cooldownHours}h)`)
    setWithdrawInput('')
  }

  const handleFastForward = (id: string) => {
    setCooldowns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unlockAt: Date.now() - 1000 } : c))
    )
    showToast('Cooldown elapsed (Sandbox). Ready to claim.')
  }

  const handleClaim = (item: CooldownItem) => {
    if (Date.now() < item.unlockAt) return showToast('Cooldown still active.')
    setCooldowns((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, claimed: true } : c))
    )
    setBalances((prev) => ({
      ...prev,
      [item.underlyingSymbol]: Number((prev[item.underlyingSymbol] + item.amount).toFixed(6)),
    }))
    pushHistory('Claimed', `+${item.amount} ${item.underlyingSymbol} to Ink wallet`)
    showToast(`Claimed ${item.amount} ${item.underlyingSymbol}`)
  }

  const bridgeTokenKey = getTokenKey(product, bridgeTokenKind)
  const bridgeTokenBal = balances[bridgeTokenKey]
  const bridgeAmtNum = Math.max(0, Number(bridgeAmount) || 0)
  const bridgeDestMeta = SUPPORTED_CHAINS.find((c) => c.id === bridgeTo) ?? SUPPORTED_CHAINS[1]

  const handleBridge = () => {
    const amt = bridgeAmtNum
    if (amt <= 0) return showToast('Enter an amount to bridge.')
    if (amt > bridgeTokenBal) return showToast(`Insufficient ${bridgeTokenKey} balance to bridge.`)
    if (bridgeFrom === bridgeTo) return showToast('Select two different networks.')

    pushHistory('Bridge (LayerZero OFT)', `${amt} ${bridgeTokenKey}: ${bridgeFrom} → ${bridgeTo}`)
    showToast(`Bridged ${amt} ${bridgeTokenKey} from ${bridgeFrom} to ${bridgeTo}`)
    setBridgeAmount('')
  }

  const handleResetDemo = () => {
    setBalances(DEFAULT_BALANCES)
    setCooldowns([])
    setHistory([])
    showToast('Sandbox balances reset.')
  }

  // Portfolio calculations
  const totalBaseUsd = PRODUCTS.reduce(
    (sum, p) => sum + balances[p.id] * ASSET_PRICES[UNDERLYING_MAP[p.id]],
    0
  )
  const totalSeniorUsd = PRODUCTS.reduce(
    (sum, p) => sum + balances[p.seniorTicker as keyof Balances] * ASSET_PRICES[UNDERLYING_MAP[p.id]],
    0
  )
  const totalJuniorUsd = PRODUCTS.reduce(
    (sum, p) => sum + balances[p.juniorTicker as keyof Balances] * ASSET_PRICES[UNDERLYING_MAP[p.id]],
    0
  )
  const totalPortfolioUsd = totalBaseUsd + totalSeniorUsd + totalJuniorUsd

  const estAnnualYieldUsd = PRODUCTS.reduce((sum, p) => {
    const price = ASSET_PRICES[UNDERLYING_MAP[p.id]]
    const senior = balances[p.seniorTicker as keyof Balances] * price * (p.seniorApyNow / 100)
    const junior = balances[p.juniorTicker as keyof Balances] * price * (p.juniorApyNow / 100)
    return sum + senior + junior
  }, 0)

  const weightedApy = totalPortfolioUsd > 0 ? (estAnnualYieldUsd / totalPortfolioUsd) * 100 : 0
  const pendingCooldownCount = cooldowns.filter((c) => !c.claimed).length
  const seniorBufferPct = Math.max(0, 100 - product.reserveBufferPct - product.juniorBufferPct)

  const shortAddr = wallet.address
    ? `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`
    : null

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f3ef] text-[#0d0d0f]">
      {/* dApp Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#0d0d0f]/12 bg-[#f4f3ef]/92 backdrop-blur-md">
        <div className="container-page flex h-full items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 text-[#0d0d0f] hover:opacity-80"
              title="Back to landing page"
            >
              <VantusLogo />
            </button>
            <button
              type="button"
              onClick={onExit}
              className="hidden sm:inline-flex items-center gap-1 rounded-sm border border-[#0d0d0f]/14 bg-[#fcfbf9] px-2.5 py-1 text-xs font-medium text-[#66666c] transition-colors hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Overview
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-1 rounded-xl border border-[#0d0d0f]/10 bg-[#ecebe6] p-1">
            {(['testnet', 'points', 'deposit', 'withdraw', 'bridge', 'ecosystem', 'portfolio', 'transparency'] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-2.5 py-1.5 text-sm font-medium capitalize transition-all inline-flex items-center gap-1.5 ${
                  tab === t
                    ? 'bg-[#0d0d0f] text-[#f4f3ef] shadow-xs'
                    : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                }`}
              >
                {t === 'testnet' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#007e7a]" />
                )}
                {t === 'points' ? 'Points' : t}
                {t === 'withdraw' && pendingCooldownCount > 0 && (
                  <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5b3df5] px-1 font-mono text-[10px] font-bold text-white">
                    {pendingCooldownCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/vantusfinance/vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Vantus Finance on GitHub"
              title="vantusfinance on GitHub"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] transition-colors hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              <GitHubLogoIcon className="h-4 w-4" />
            </a>
            <a
              href="https://x.com/Vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Vantus on X"
              title="@Vantusfinance on X"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] transition-colors hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              <XLogoIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://docs.vantusfinance.app"
              target="_blank"
              rel="noreferrer"
              className="hidden xl:inline-flex h-9 items-center gap-1 rounded-lg border border-[#0d0d0f]/12 bg-[#fcfbf9] px-3 text-xs font-medium text-[#5c5c63] hover:border-[#0d0d0f]/35 hover:text-[#0d0d0f]"
            >
              Docs
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <span className="hidden sm:inline-flex">
              <InkBadge />
            </span>
            {wallet.authenticated ? (
              <ProfileMenu
                address={wallet.address}
                userLabel={wallet.userLabel}
                chainId={wallet.chainId}
                onSwitchToInk={() => wallet.switchToInk(true)}
                onDisconnect={wallet.disconnect}
                onOpenPortfolio={() => setTab('portfolio')}
                onOpenQuests={() => {
                  setTab('testnet')
                  setTimeout(() => {
                    document
                      .getElementById('testnet-quests')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }, 120)
                }}
                onOpenPoints={() => setTab('points')}
                onOpenFaucet={() => {
                  setTab('testnet')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            ) : (
              <button
                type="button"
                onClick={wallet.connect}
                disabled={wallet.connecting}
                className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#0d0d0f] px-3.5 text-xs font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5] disabled:opacity-50"
              >
                <Wallet className="h-3.5 w-3.5" />
                {wallet.connecting ? 'Loading…' : 'Sign In / Connect'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile tab bar */}
      <div className="flex md:hidden items-center justify-between border-b border-[#0d0d0f]/10 bg-[#ecebe6] px-2.5 py-2 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(['testnet', 'points', 'deposit', 'withdraw', 'bridge', 'ecosystem', 'portfolio', 'transparency'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold capitalize transition-colors ${
              tab === t ? 'bg-[#0d0d0f] text-[#f4f3ef] shadow-xs' : 'text-[#5c5c63]'
            }`}
          >
            {t === 'testnet' && <span className="h-1.5 w-1.5 rounded-full bg-[#007e7a]" />}
            {t}
            {t === 'withdraw' && pendingCooldownCount > 0 ? ` (${pendingCooldownCount})` : ''}
          </button>
        ))}
      </div>

      {/* Status banner — single clean row on mobile & desktop */}
      <div className="border-b border-[#0d0d0f]/8 bg-[#ecebe6]/60">
        <div className="container-page flex items-center justify-between gap-2 py-2 text-xs text-[#5c5c63]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#5b3df5]" />
            <span className="truncate sm:hidden">
              {wallet.address
                ? `Ink · ${shortAddr}`
                : 'Sandbox · Ink'}
            </span>
            <span className="hidden sm:inline">
              {wallet.authenticated
                ? `Signed in via Privy${shortAddr ? ` · ${shortAddr}` : ''} · ${wallet.isInk ? 'Ink' : wallet.chainId ? `Chain ${wallet.chainId}` : 'Embedded Wallet'}`
                : 'Sign in with Privy (Email, Google, X, or EVM Wallet) for Ink Sepolia Testnet'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden md:inline font-mono text-[11px] text-[#5c5c63]">
              Protocol TVL <span className="font-semibold text-[#0d0d0f]">$42.85M</span> · Gas{' '}
              <span className="font-semibold text-[#007e7a]">&lt;$0.001</span>
            </span>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 rounded-md border border-[#0d0d0f]/12 bg-[#fcfbf9] px-2 py-0.5 text-[11px] font-medium text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:text-[#5b3df5]"
            >
              <RefreshCw className="h-3 w-3" />
              <span className="sm:hidden">Reset</span>
              <span className="hidden sm:inline">Reset demo</span>
            </button>
          </div>
        </div>
      </div>

      {wallet.error && (
        <div className="container-page mt-4">
          <div className="flex items-center gap-2 rounded-sm border border-[#a8343f]/30 bg-[#a8343f]/8 px-4 py-2.5 text-xs text-[#a8343f]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {wallet.error}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-sm border border-[#0d0d0f]/20 bg-[#0d0d0f] px-4 py-3 text-sm text-[#f4f3ef] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#4fc7bf] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <main className="container-page flex-1 py-5 sm:py-8">
        {/* Product Family Selector — compact 3-col grid on mobile, rich cards on md+ */}
        {tab !== 'portfolio' && tab !== 'transparency' && (
          <div className="mb-5 grid grid-cols-3 gap-2 sm:mb-7 md:gap-3.5">
            {PRODUCTS.map((p) => {
              const active = productId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProductId(p.id)}
                  className={`relative overflow-hidden rounded-xl border p-2.5 text-left transition-all md:p-4 ${
                    active
                      ? 'border-[#0d0d0f] bg-[#fcfbf9] shadow-[0_6px_20px_rgba(13,13,15,0.08)]'
                      : 'border-[#0d0d0f]/12 bg-[#fcfbf9]/75 hover:border-[#0d0d0f]/30 hover:bg-[#fcfbf9]'
                  }`}
                >
                  {active && (
                    <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#5b3df5] to-[#007e7a]" />
                  )}

                  {/* Mobile compact view */}
                  <div className="flex flex-col items-center text-center md:hidden">
                    <TokenIcon id={p.id} size={24} />
                    <span className="mt-1.5 text-xs font-bold text-[#0d0d0f]">{p.name}</span>
                    <span className="mt-0.5 font-mono text-[10px] font-semibold text-[#5b3df5]">
                      Up to {p.juniorApyNow.toFixed(1)}%
                    </span>
                  </div>

                  {/* Desktop rich view */}
                  <div className="hidden md:block">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <TokenIcon id={p.id} size={28} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#0d0d0f]">{p.name}</span>
                            <span className="rounded-md bg-[#ecebe6] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5c5c63]">
                              {p.tvlUsd}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#66666c]">{p.subtitle}</div>
                        </div>
                      </div>
                      <MiniSparkline
                        points={APY_HISTORY[p.id].junior}
                        color={active ? '#5b3df5' : '#007e7a'}
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#0d0d0f]/8 pt-2.5 font-mono text-xs">
                      <span>
                        <span className="text-[#66666c]">Core </span>
                        <span className="font-semibold text-[#007e7a]">{p.seniorApyNow.toFixed(2)}%</span>
                      </span>
                      <span>
                        <span className="text-[#66666c]">Boost </span>
                        <span className="font-semibold text-[#5b3df5]">{p.juniorApyNow.toFixed(2)}%</span>
                      </span>
                      <span className="text-[11px] text-[#66666c]">{p.backingRatio}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* DEPOSIT TAB */}
        {tab === 'deposit' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-[0_2px_10px_rgba(13,13,15,0.04)] sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0d0d0f]/10 pb-4">
                <div className="flex items-center gap-3">
                  <TokenIcon id={product.id} size={36} />
                  <div>
                    <h1 className="text-lg font-bold tracking-[-0.02em] sm:text-xl">
                      Deposit {underlying} on Ink
                    </h1>
                    <p className="text-xs text-[#5c5c63]">
                      Mint 1:1 into {product.name} or stake directly into a yield tranche.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  <span className="rounded-md border border-[#007e7a]/25 bg-[#007e7a]/8 px-2 py-1 font-semibold text-[#007e7a]">
                    {product.backingRatio} Backed
                  </span>
                  <span className="rounded-md border border-[#0d0d0f]/12 bg-[#f4f3ef] px-2 py-1 text-[#5c5c63]">
                    {product.cooldownHours}h Cooldown
                  </span>
                </div>
              </div>

              {/* Output token selector */}
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium uppercase tracking-wider text-[#66666c]">
                    Output Token
                  </label>
                  <span className="font-mono text-[11px] text-[#66666c]">ERC-4626 Vaults</span>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    {
                      key: 'base' as OutputType,
                      label: 'Base (1:1)',
                      ticker: product.name,
                      apy: '0.00% APY',
                      badge: 'Liquid',
                      note: '1:1 collateral backing',
                    },
                    {
                      key: 'senior' as OutputType,
                      label: 'Core Tranche',
                      ticker: product.seniorTicker,
                      apy: `${product.seniorApyNow.toFixed(2)}% APY`,
                      badge: 'Protected',
                      note: 'Shielded by Reserve + Boost',
                    },
                    {
                      key: 'junior' as OutputType,
                      label: 'Boost Tranche',
                      ticker: product.juniorTicker,
                      apy: `${product.juniorApyNow.toFixed(2)}% APY`,
                      badge: '1.8x Yield',
                      note: 'Amplified · First-loss',
                    },
                  ].map((opt) => {
                    const selected = outputType === opt.key
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setOutputType(opt.key)}
                        className={`relative overflow-hidden rounded-xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-[#5b3df5] bg-[#5b3df5]/[0.06] shadow-[0_2px_12px_rgba(91,61,245,0.10)]'
                            : 'border-[#0d0d0f]/12 bg-[#f4f3ef] hover:border-[#0d0d0f]/30'
                        }`}
                      >
                        {selected && (
                          <div className="absolute inset-x-0 top-0 h-[2px] bg-[#5b3df5]" />
                        )}
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#66666c]">
                            <TrancheTokenIcon productId={product.id} kind={opt.key} size={18} />
                            {opt.label}
                          </span>
                          <span className="rounded-xs bg-[#0d0d0f]/6 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0d0d0f]">
                            {opt.badge}
                          </span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <span className="font-mono text-sm font-semibold text-[#0d0d0f]">
                            {opt.apy}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#5b3df5]">
                            {opt.ticker}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[#66666c]">{opt.note}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Amount Input */}
              <div className="mt-5 rounded-xl border border-[#0d0d0f]/14 bg-[#f4f3ef] p-4 focus-within:border-[#5b3df5] transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c5c63]">
                  <span>Amount ({underlying})</span>
                  <span className="font-mono">
                    Balance:{' '}
                    <strong className="text-[#0d0d0f]">
                      {underlyingBal.toLocaleString(undefined, { maximumFractionDigits: 4 })} {underlying}
                    </strong>
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full min-w-0 bg-transparent font-mono text-2xl sm:text-3xl font-bold text-[#0d0d0f] focus:outline-none"
                  />
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#0d0d0f]/12 bg-[#fcfbf9] px-3 py-1.5 font-mono text-xs font-semibold text-[#0d0d0f] shadow-2xs">
                    <UnderlyingIcon symbol={underlying} size={18} />
                    {underlying}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0d0d0f]/10 pt-2.5">
                  <span className="font-mono text-xs text-[#5c5c63]">
                    ≈ ${(depositAmt * assetPrice).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0.25, 0.5, 0.75, 1].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() =>
                          setAmountInput(String(Number((underlyingBal * pct).toFixed(4))))
                        }
                        className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:bg-[#5b3df5] hover:text-white"
                      >
                        {pct === 1 ? 'MAX' : `${pct * 100}%`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Preview summary — clean non-wrapping rows on mobile */}
              <div className="mt-4 space-y-2.5 rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef]/80 p-4 text-xs">
                <div className="flex flex-col gap-1.5 border-b border-[#0d0d0f]/8 pb-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[#5c5c63]">Execution Route</span>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap">
                    <span className="rounded-md bg-[#fcfbf9] px-2 py-0.5 border border-[#0d0d0f]/10">
                      {underlying}
                    </span>
                    <span className="text-[#66666c]">→</span>
                    <span className="rounded-md bg-[#5b3df5]/10 px-2 py-0.5 text-[#5b3df5] font-semibold">
                      Ink Vault
                    </span>
                    <span className="text-[#66666c]">→</span>
                    <span className="rounded-md bg-[#007e7a]/10 px-2 py-0.5 text-[#007e7a] font-semibold">
                      {outKey}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[#5c5c63]">You receive</span>
                  <span className="font-mono font-semibold text-[#0d0d0f] whitespace-nowrap text-right">
                    {depositAmt.toLocaleString(undefined, { maximumFractionDigits: 4 })} {outKey}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5c5c63]">30-Day Est. Yield</span>
                  <span className="font-mono font-semibold text-[#007e7a] whitespace-nowrap text-right">
                    +{(((depositAmt * outApy) / 100) / 12).toLocaleString(undefined, { maximumFractionDigits: 4 })}{' '}
                    {underlying}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5c5c63]">Annual Est. Yield</span>
                  <span className="font-mono font-semibold text-[#5b3df5] whitespace-nowrap text-right">
                    +{((depositAmt * outApy) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}{' '}
                    {underlying} ({outApy.toFixed(2)}%)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5c5c63]">Cooldown</span>
                  <span className="font-mono font-medium text-[#0d0d0f] whitespace-nowrap">
                    {product.cooldownHours} hours
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDeposit}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0d0d0f] text-sm font-semibold text-[#f4f3ef] shadow-sm transition-colors hover:bg-[#5b3df5]"
              >
                <span>
                  Deposit {underlying} → Mint {outKey}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            {/* Side info panel */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <LightApyChart product={product} />

              <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 shadow-[0_2px_10px_rgba(13,13,15,0.04)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#66666c]">
                    Your {product.name} Positions
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#0d0d0f]">
                    ${totalPortfolioUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} total
                  </span>
                </div>
                <div className="mt-3.5 space-y-2.5 text-sm">
                  {(
                    [
                      ['base', 'Base', product.name, balances[product.id]],
                      ['senior', 'Core', product.seniorTicker, balances[product.seniorTicker as keyof Balances]],
                      ['junior', 'Boost', product.juniorTicker, balances[product.juniorTicker as keyof Balances]],
                    ] as [OutputType, string, string, number][]
                  ).map(([kind, label, ticker, bal]) => (
                    <div
                      key={ticker}
                      className="flex items-center justify-between border-b border-[#0d0d0f]/8 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <TrancheTokenIcon productId={product.id} kind={kind} size={22} />
                        <div>
                          <span className="font-mono font-semibold text-[#0d0d0f]">{ticker}</span>
                          <span className="ml-2 text-xs text-[#66666c]">{label}</span>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="font-medium text-[#0d0d0f]">
                          {bal.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                        </div>
                        <div className="text-[10px] text-[#66666c]">
                          ${(bal * assetPrice).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dark contrast protection & waterfall card */}
              <div className="rounded-xl border border-[#0d0d0f]/14 bg-[#1b1b1e] p-5 text-[#dcdbd7] shadow-[0_4px_16px_rgba(13,13,15,0.12)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#b7a6ff]">
                    <Shield className="h-4 w-4" />
                    Loss Waterfall on Ink
                  </div>
                  <span className="font-mono text-xs text-[#4fc7bf]">
                    {(product.reserveBufferPct + product.juniorBufferPct).toFixed(1)}% Buffer
                  </span>
                </div>

                {/* Waterfall Bar */}
                <div className="mt-3.5 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${product.reserveBufferPct}%` }}
                    className="bg-amber-400"
                    title="Reserve Fund"
                  />
                  <div
                    style={{ width: `${product.juniorBufferPct}%` }}
                    className="bg-[#7c5cff]"
                    title="Boost Tranche"
                  />
                  <div
                    style={{ width: `${seniorBufferPct}%` }}
                    className="bg-[#4fc7bf]"
                    title="Core Protected"
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="rounded-sm bg-[#232327] p-2">
                    <div className="flex items-center gap-1 text-[#9e9d99]">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      1. Reserve
                    </div>
                    <div className="mt-0.5 font-semibold text-[#fcfbf9]">
                      {product.reserveBufferPct}%
                    </div>
                  </div>
                  <div className="rounded-sm bg-[#232327] p-2">
                    <div className="flex items-center gap-1 text-[#9e9d99]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7c5cff]" />
                      2. Boost
                    </div>
                    <div className="mt-0.5 font-semibold text-[#b7a6ff]">
                      {product.juniorBufferPct}%
                    </div>
                  </div>
                  <div className="rounded-sm bg-[#232327] p-2">
                    <div className="flex items-center gap-1 text-[#9e9d99]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#4fc7bf]" />
                      3. Core
                    </div>
                    <div className="mt-0.5 font-semibold text-[#4fc7bf]">
                      {seniorBufferPct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WITHDRAW TAB */}
        {tab === 'withdraw' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-6 shadow-[0_2px_8px_rgba(13,13,15,0.04)] lg:col-span-6">
              <h1 className="text-xl font-semibold tracking-[-0.02em]">
                Request Redemption ({product.name})
              </h1>
              <p className="mt-1 text-xs text-[#66666c]">
                Redemptions enter a {product.cooldownHours}-hour cooldown queue to unwind strategy
                positions cleanly.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {(['base', 'senior', 'junior'] as OutputType[]).map((kind) => {
                  const k = getTokenKey(product, kind)
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setWithdrawSource(kind)}
                      className={`rounded-sm border p-2.5 text-left transition-colors ${
                        withdrawSource === kind
                          ? 'border-[#5b3df5] bg-[#5b3df5]/6'
                          : 'border-[#0d0d0f]/14 bg-[#f4f3ef] hover:border-[#0d0d0f]/35'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                        <TrancheTokenIcon productId={product.id} kind={kind} size={18} />
                        {k}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-[#66666c]">
                        {balances[k].toLocaleString(undefined, { maximumFractionDigits: 4 })}
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 rounded-sm border border-[#0d0d0f]/16 bg-[#f4f3ef] p-4 focus-within:border-[#5b3df5]">
                <div className="flex items-center justify-between text-xs text-[#66666c]">
                  <span>Amount to redeem</span>
                  <span className="font-mono">
                    Available: <strong className="text-[#0d0d0f]">{withdrawBal} {withdrawKey}</strong>
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={withdrawInput}
                  onChange={(e) => setWithdrawInput(e.target.value)}
                  placeholder="0.00"
                  className="mt-2 w-full bg-transparent font-mono text-2xl font-semibold text-[#0d0d0f] focus:outline-none"
                />
                <div className="mt-3 flex items-center justify-between border-t border-[#0d0d0f]/10 pt-2.5">
                  <span className="font-mono text-xs text-[#66666c]">
                    ≈ ${(withdrawAmt * assetPrice).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </span>
                  <div className="flex gap-1.5">
                    {[0.25, 0.5, 0.75, 1].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() =>
                          setWithdrawInput(String(Number((withdrawBal * pct).toFixed(4))))
                        }
                        className="rounded-xs border border-[#0d0d0f]/14 bg-[#fcfbf9] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0d0d0f] hover:border-[#5b3df5] hover:bg-[#5b3df5] hover:text-white"
                      >
                        {pct === 1 ? 'MAX' : `${pct * 100}%`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestWithdraw}
                className="mt-5 h-11 w-full rounded-sm bg-[#0d0d0f] text-sm font-medium text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
              >
                Start {product.cooldownHours}h Cooldown → Claim {underlying}
              </button>
            </div>

            {/* Cooldown Queue */}
            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-6 shadow-[0_2px_8px_rgba(13,13,15,0.04)] lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#0d0d0f]/10 pb-3">
                <h2 className="text-base font-semibold">Cooldown Queue</h2>
                <span className="rounded-xs bg-[#ecebe6] px-2 py-0.5 font-mono text-xs text-[#0d0d0f]">
                  {pendingCooldownCount} pending
                </span>
              </div>

              {cooldowns.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#66666c]">
                  No redemption requests yet. Submit a withdrawal on the left to test the cooldown
                  queue.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {cooldowns.map((c) => {
                    const ready = Date.now() >= c.unlockAt
                    return (
                      <div
                        key={c.id}
                        className="rounded-sm border border-[#0d0d0f]/12 bg-[#f4f3ef] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="font-mono text-sm font-semibold text-[#0d0d0f]">
                              {c.amount} {c.sourceTicker} → {c.underlyingSymbol}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-xs">
                              <Clock className="h-3.5 w-3.5 text-[#66666c]" />
                              {c.claimed ? (
                                <span className="font-medium text-[#66666c]">Claimed</span>
                              ) : ready ? (
                                <span className="font-semibold text-[#007e7a]">Ready to claim</span>
                              ) : (
                                <span className="font-medium text-[#b45309]">Cooldown active</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!c.claimed && !ready && (
                              <button
                                type="button"
                                onClick={() => handleFastForward(c.id)}
                                className="rounded-sm border border-[#0d0d0f]/20 bg-[#fcfbf9] px-2.5 py-1.5 text-xs font-medium text-[#0d0d0f] hover:border-[#5b3df5] hover:text-[#5b3df5]"
                              >
                                Fast-forward
                              </button>
                            )}
                            {!c.claimed && (
                              <button
                                type="button"
                                disabled={!ready}
                                onClick={() => handleClaim(c)}
                                className="rounded-sm bg-[#0d0d0f] px-3 py-1.5 text-xs font-medium text-[#f4f3ef] disabled:opacity-35 hover:bg-[#5b3df5]"
                              >
                                Claim
                              </button>
                            )}
                          </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#0d0d0f]/10">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              c.claimed || ready ? 'w-full bg-[#007e7a]' : 'w-1/3 bg-[#5b3df5]'
                            }`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BRIDGE TAB */}
        {tab === 'bridge' && (
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-6 shadow-[0_2px_8px_rgba(13,13,15,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0d0d0f]/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-semibold tracking-[-0.02em]">
                      Omnichain Bridge
                    </h1>
                    <span className="rounded-xs border border-[#5b3df5]/25 bg-[#5b3df5]/8 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5b3df5]">
                      16 Chains · LayerZero V2
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#66666c]">
                    Transfer Vantus Base, Core, or Boost OFT tokens across all major EVM &amp; SVM networks.
                  </p>
                </div>
                <Globe className="h-5 w-5 text-[#5b3df5]" />
              </div>

              {/* Token Tranche Selector */}
              <div className="mt-5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#66666c]">
                  Token to Bridge
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['base', 'senior', 'junior'] as OutputType[]).map((kind) => {
                    const tk = getTokenKey(product, kind)
                    const active = bridgeTokenKind === kind
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setBridgeTokenKind(kind)}
                        className={`flex items-center justify-between rounded-sm border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#5b3df5] bg-[#5b3df5]/6'
                            : 'border-[#0d0d0f]/14 bg-[#f4f3ef] hover:border-[#0d0d0f]/35'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <TrancheTokenIcon productId={product.id} kind={kind} size={20} />
                          <div>
                            <div className="font-mono text-xs font-semibold text-[#0d0d0f]">
                              {tk}
                            </div>
                            <div className="text-[10px] text-[#66666c]">
                              {kind === 'base' ? 'Base' : kind === 'senior' ? 'Core' : 'Boost'}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#66666c]">
                          {balances[tk].toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* From / To Chain Pickers */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-11 sm:items-end">
                <div className="sm:col-span-5">
                  <ChainPicker label="From Network" value={bridgeFrom} onChange={setBridgeFrom} />
                </div>

                <div className="flex justify-center sm:col-span-1 sm:pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBridgeFrom(bridgeTo)
                      setBridgeTo(bridgeFrom)
                    }}
                    className="rounded-sm border border-[#0d0d0f]/15 bg-[#f4f3ef] p-2.5 transition-colors hover:border-[#5b3df5] hover:bg-[#ecebe6]"
                    aria-label="Swap networks"
                  >
                    <ArrowDownUp className="h-4 w-4" />
                  </button>
                </div>

                <div className="sm:col-span-5">
                  <ChainPicker label="To Network" value={bridgeTo} onChange={setBridgeTo} />
                </div>
              </div>

              {/* Amount Input */}
              <div className="mt-4 rounded-sm border border-[#0d0d0f]/16 bg-[#f4f3ef] p-4 focus-within:border-[#5b3df5]">
                <div className="flex justify-between text-xs text-[#66666c]">
                  <span>Amount ({bridgeTokenKey})</span>
                  <span className="font-mono">
                    Balance:{' '}
                    <strong className="text-[#0d0d0f]">
                      {bridgeTokenBal.toLocaleString(undefined, { maximumFractionDigits: 4 })}{' '}
                      {bridgeTokenKey}
                    </strong>
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={bridgeAmount}
                    onChange={(e) => setBridgeAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-transparent font-mono text-2xl font-semibold focus:outline-none"
                  />
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#0d0d0f]/12 bg-[#fcfbf9] px-2.5 py-1.5 font-mono text-xs font-semibold">
                    <TrancheTokenIcon productId={product.id} kind={bridgeTokenKind} size={18} />
                    {bridgeTokenKey}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0d0d0f]/10 pt-2.5">
                  <span className="font-mono text-xs text-[#66666c]">
                    ≈ ${(bridgeAmtNum * assetPrice).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0.25, 0.5, 0.75, 1].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() =>
                          setBridgeAmount(String(Number((bridgeTokenBal * pct).toFixed(4))))
                        }
                        className="rounded-xs border border-[#0d0d0f]/14 bg-[#fcfbf9] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0d0d0f] hover:border-[#5b3df5] hover:bg-[#5b3df5] hover:text-white"
                      >
                        {pct === 1 ? 'MAX' : `${pct * 100}%`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bridge Route Details */}
              <div className="mt-4 space-y-2 rounded-sm border border-[#0d0d0f]/10 bg-[#f4f3ef]/70 p-3.5 text-xs">
                <div className="flex items-center justify-between border-b border-[#0d0d0f]/8 pb-2.5">
                  <span className="text-[#66666c]">Route</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium">
                    <ChainIcon chain={bridgeFrom} size={16} />
                    {bridgeFrom}
                    <span className="text-[#66666c]">→</span>
                    <span className="rounded-xs bg-[#5b3df5]/10 px-1.5 py-0.5 text-[#5b3df5]">
                      LZ V2 OFT
                    </span>
                    <span className="text-[#66666c]">→</span>
                    <ChainIcon chain={bridgeTo} size={16} />
                    {bridgeTo}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66666c]">Estimated Arrival</span>
                  <span className="font-mono font-semibold text-[#007e7a]">
                    {bridgeDestMeta.eta}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66666c]">Relayer Gas Fee</span>
                  <span className="font-mono font-medium">{bridgeDestMeta.fee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66666c]">Slippage</span>
                  <span className="font-mono font-medium">0.00% (Burn &amp; Mint OFT)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBridge}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#0d0d0f] text-sm font-medium text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
              >
                <span>
                  Bridge {bridgeTokenKey}: {bridgeFrom} → {bridgeTo}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            {/* Supported Chains Quick Strip */}
            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-4 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#66666c]">
                  All Supported Networks ({SUPPORTED_CHAINS.length})
                </span>
                <span className="font-mono text-[11px] text-[#66666c]">Click to set destination</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SUPPORTED_CHAINS.map((c) => {
                  const isDest = bridgeTo === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setBridgeTo(c.id)}
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isDest
                          ? 'border-[#5b3df5] bg-[#5b3df5]/10 text-[#0d0d0f]'
                          : 'border-[#0d0d0f]/12 bg-[#f4f3ef] text-[#0d0d0f] hover:border-[#0d0d0f]/35'
                      }`}
                    >
                      <ChainIcon chain={c.id} size={16} />
                      <span>{c.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* PORTFOLIO TAB */}
        {tab === 'portfolio' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Total Deposited Value
                </div>
                <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#0d0d0f]">
                  ${totalPortfolioUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </div>
              </div>
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Est. Annual Yield
                </div>
                <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#5b3df5]">
                  +${estAnnualYieldUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </div>
              </div>
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Weighted APY
                </div>
                <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#007e7a]">
                  {weightedApy.toFixed(2)}%
                </div>
              </div>
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Active Network
                </div>
                <div className="mt-2 flex items-center gap-2 text-2xl font-semibold text-[#0d0d0f]">
                  <Layers className="h-5 w-5 text-[#5b3df5]" />
                  Ink L2
                </div>
              </div>
            </div>

            {/* Tranche Mix Bar */}
            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#66666c]">
                  Portfolio Tranche Mix
                </span>
                <div className="flex items-center gap-4 font-mono">
                  <span>Base ${totalBaseUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                  <span className="text-[#007e7a]">
                    Core ${totalSeniorUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[#5b3df5]">
                    Boost ${totalJuniorUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#ecebe6]">
                {totalPortfolioUsd > 0 && (
                  <>
                    <div
                      style={{ width: `${(totalBaseUsd / totalPortfolioUsd) * 100}%` }}
                      className="bg-[#0d0d0f]/45"
                    />
                    <div
                      style={{ width: `${(totalSeniorUsd / totalPortfolioUsd) * 100}%` }}
                      className="bg-[#007e7a]"
                    />
                    <div
                      style={{ width: `${(totalJuniorUsd / totalPortfolioUsd) * 100}%` }}
                      className="bg-[#5b3df5]"
                    />
                  </>
                )}
              </div>
            </div>

            <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-6 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
              <h2 className="text-base font-semibold">Positions by Tranche</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#0d0d0f]/12 text-xs uppercase tracking-wider text-[#66666c]">
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Base (1:1)</th>
                      <th className="pb-3">Core</th>
                      <th className="pb-3">Boost</th>
                      <th className="pb-3">Est. Value</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0d0d0f]/8 font-mono">
                    {PRODUCTS.map((p) => {
                      const price = ASSET_PRICES[UNDERLYING_MAP[p.id]]
                      const rowUsd =
                        (balances[p.id] +
                          balances[p.seniorTicker as keyof Balances] +
                          balances[p.juniorTicker as keyof Balances]) *
                        price
                      return (
                        <tr key={p.id}>
                          <td className="py-3.5 font-sans font-semibold text-[#0d0d0f]">
                            <div className="flex items-center gap-2">
                              <TokenIcon id={p.id} size={24} />
                              {p.name}
                            </div>
                          </td>
                          <td className="py-3.5">{balances[p.id]}</td>
                          <td className="py-3.5 text-[#007e7a]">
                            {balances[p.seniorTicker as keyof Balances]} {p.seniorTicker}
                          </td>
                          <td className="py-3.5 text-[#5b3df5]">
                            {balances[p.juniorTicker as keyof Balances]} {p.juniorTicker}
                          </td>
                          <td className="py-3.5 font-semibold text-[#0d0d0f]">
                            ${rowUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 text-right font-sans">
                            <button
                              type="button"
                              onClick={() => {
                                setProductId(p.id)
                                setTab('deposit')
                              }}
                              className="rounded-sm border border-[#0d0d0f]/18 px-3 py-1 text-xs font-medium hover:bg-[#0d0d0f] hover:text-[#f4f3ef]"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {history.length > 0 && (
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-6 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <h2 className="text-base font-semibold">Recent Activity</h2>
                <ul className="mt-3 divide-y divide-[#0d0d0f]/8 text-sm">
                  {history.map((h) => (
                    <li key={h.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <span className="font-medium text-[#0d0d0f]">{h.action}</span>
                        <span className="ml-2 text-xs text-[#66666c]">{h.detail}</span>
                      </div>
                      <span className="font-mono text-xs text-[#66666c]">{h.timestamp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* TRANSPARENCY TAB */}
        {tab === 'transparency' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Total Value Locked
                </div>
                <div className="mt-2 font-mono text-3xl font-semibold text-[#0d0d0f]">$42.85M</div>
                <div className="mt-1 text-xs text-[#007e7a]">101.6% avg collateral backing</div>
              </div>
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_1px_3px_rgba(13,13,15,0.04)]">
                <div className="text-xs uppercase tracking-wider text-[#66666c]">
                  Protocol Reserve Buffer
                </div>
                <div className="mt-2 font-mono text-3xl font-semibold text-[#5b3df5]">$1.92M</div>
                <div className="mt-1 text-xs text-[#66666c]">First-loss reserve before tranches</div>
              </div>
              <div className="rounded-md border border-[#0d0d0f]/14 bg-[#1b1b1e] p-5 text-[#f4f3ef]">
                <div className="text-xs uppercase tracking-wider text-[#b7a6ff]">
                  Proof of Backing
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#4fc7bf]">
                  Verified · Weekly NAV
                </div>
                <div className="mt-1 text-xs text-[#9e9d99]">
                  Onchain Ink vaults + MPC custody attestations
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {PRODUCTS.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-md border border-[#0d0d0f]/14 bg-[#fcfbf9] p-5 shadow-[0_2px_8px_rgba(13,13,15,0.04)]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#0d0d0f]/10 pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <TokenIcon id={p.id} size={28} />
                        <div>
                          <div className="font-semibold text-[#0d0d0f]">{p.name} Vaults</div>
                          <div className="font-mono text-[11px] text-[#66666c]">
                            TVL {p.tvlUsd} · {p.backingRatio} backed
                          </div>
                        </div>
                      </div>
                      <Activity className="h-4 w-4 text-[#5b3df5]" />
                    </div>

                    <div className="mt-4 space-y-3">
                      {p.holdings.map((h) => (
                        <div key={h.venue}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#0d0d0f]">{h.venue}</span>
                            <span className="font-mono font-semibold text-[#0d0d0f]">
                              {h.allocationPct}%
                            </span>
                          </div>
                          <div className="text-[11px] text-[#66666c]">
                            {h.strategy} · {h.chain}
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ecebe6]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#007e7a]"
                              style={{ width: `${h.allocationPct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[#0d0d0f]/10 pt-3.5 font-mono text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#66666c]">Strategy Wallet</span>
                      <button
                        type="button"
                        onClick={() => copyAddress(p.strategyWallet)}
                        className="inline-flex items-center gap-1 text-[#0d0d0f] hover:text-[#5b3df5]"
                      >
                        {p.strategyWallet.slice(0, 8)}…{p.strategyWallet.slice(-4)}
                        {copiedAddr === p.strategyWallet ? (
                          <Check className="h-3 w-3 text-[#007e7a]" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#66666c]">Ink Vault</span>
                      <button
                        type="button"
                        onClick={() => copyAddress(p.vaultContract)}
                        className="inline-flex items-center gap-1 text-[#0d0d0f] hover:text-[#5b3df5]"
                      >
                        {p.vaultContract.slice(0, 8)}…{p.vaultContract.slice(-4)}
                        {copiedAddr === p.vaultContract ? (
                          <Check className="h-3 w-3 text-[#007e7a]" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* LIVE ON-CHAIN INK SEPOLIA TESTNET TAB */}
        {tab === 'testnet' && (
          <TestnetPanel
            walletAddress={wallet.address}
            chainId={wallet.chainId}
            onConnect={wallet.connect}
            onSwitchSepolia={() => wallet.switchToInk(true)}
            getEthereumProvider={wallet.getEthereumProvider}
          />
        )}

        {/* POINTS & LEADERBOARD TAB */}
        {tab === 'points' && (
          <PointsLeaderboardTab
            walletAddress={wallet.address}
            userLabel={wallet.userLabel}
            onConnect={wallet.connect}
            onOpenQuests={() => {
              setTab('testnet')
              setTimeout(() => {
                document.getElementById('testnet-quests')?.scrollIntoView({ behavior: 'smooth' })
              }, 120)
            }}
          />
        )}

        {/* ECOSYSTEM / DEFI INTEGRATIONS TAB */}
        {tab === 'ecosystem' && (
          <EcosystemTab
            onSelectMint={(prodId, tranche) => {
              setProductId(prodId)
              setOutputType(tranche)
              setTab('deposit')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
      </main>

      {/* dApp Footer with Quests & Points Leaderboard */}
      <footer className="mt-12 border-t border-[#0d0d0f]/10 bg-[#fcfbf9] py-8 text-xs text-[#5c5c63]">
        <div className="container-page flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <VantusLogo className="text-[#0d0d0f]" />
            <span className="hidden sm:inline text-[#66666c]">· Native Structured Yield on Ink L2</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setTab('testnet')
                setTimeout(() => {
                  document.getElementById('testnet-quests')?.scrollIntoView({ behavior: 'smooth' })
                }, 120)
              }}
              className="font-medium text-[#0d0d0f] transition-colors hover:text-[#5b3df5]"
            >
              Testnet Quests
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('points')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="font-medium text-[#0d0d0f] transition-colors hover:text-[#5b3df5]"
            >
              Points Leaderboard
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('ecosystem')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="transition-colors hover:text-[#0d0d0f]"
            >
              Ecosystem
            </button>
            <a
              href="https://docs.vantusfinance.app"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#0d0d0f]"
            >
              Docs
            </a>
            <a
              href="https://github.com/vantusfinance/vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="vantusfinance on GitHub"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:text-[#5b3df5]"
            >
              <GitHubLogoIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://x.com/Vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              title="@Vantusfinance on X"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:text-[#5b3df5]"
            >
              <XLogoIcon className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
