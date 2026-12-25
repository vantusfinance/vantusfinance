import { useState, useEffect } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  ShieldCheck,
  Activity,
  KeyRound,
  Copy,
  Check,
  ExternalLink,
  Layers,
  Sparkles,
  Globe,
  Zap,
  Lock,
} from 'lucide-react'
import { PRODUCTS, STRATEGIES, type Product } from './data/products'
import {
  VantusLogo,
  TokenIcon,
  ChainIcon,
  SUPPORTED_CHAINS,
  XLogoIcon,
  GitHubLogoIcon,
} from './components/Icons'
import { ProductModal } from './components/ProductModal'
import { DappView, type DappTab } from './components/DappView'
import { DocsView } from './components/DocsView'
import { Reveal } from './components/Motion'

function MiniSparkline({ color, points }: { color: string; points: string }) {
  return (
    <svg viewBox="0 0 120 32" className="h-8 w-24 shrink-0" fill="none" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        className="animate-spark-draw"
      />
    </svg>
  )
}

const SPARKLINES: Record<Product['id'], string> = {
  vtUSD: '2,26 20,24 38,22 56,19 74,15 92,12 118,6',
  vtETH: '2,25 22,23 42,20 62,18 82,14 100,11 118,8',
  vtBTC: '2,26 24,25 46,23 68,20 90,17 118,12',
}

export function App() {
  const isDocsSubdomain =
    typeof window !== 'undefined' && window.location.hostname.startsWith('docs.')
  const [docsOpen, setDocsOpen] = useState(
    () => isDocsSubdomain || window.location.hash.startsWith('#docs')
  )
  const [docsInitialSlug, setDocsInitialSlug] = useState('overview')
  const [dappOpen, setDappOpen] = useState(
    () => !isDocsSubdomain && window.location.hash.startsWith('#app')
  )
  const [dappInitialProduct, setDappInitialProduct] = useState<Product['id']>('vtUSD')
  const [dappInitialTab, setDappInitialTab] = useState<DappTab>(() => {
    const h = window.location.hash
    if (h === '#app/points') return 'points'
    if (h === '#app/ecosystem') return 'ecosystem'
    return 'testnet'
  })
  const [dappScrollToQuests, setDappScrollToQuests] = useState(
    () => window.location.hash === '#app/quests'
  )
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const [heroProdId, setHeroProdId] = useState<Product['id']>('vtUSD')
  const [heroTranche, setHeroTranche] = useState<'core' | 'boost'>('boost')
  const [simUsd, setSimUsd] = useState(25000)
  const [activeStrategyId, setActiveStrategyId] = useState(STRATEGIES[0].id)
  const [drawdownPct, setDrawdownPct] = useState(6)
  const [transparencyId, setTransparencyId] = useState<Product['id']>('vtUSD')
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const heroProduct = PRODUCTS.find((p) => p.id === heroProdId) ?? PRODUCTS[0]
  const activeStrategy = STRATEGIES.find((s) => s.id === activeStrategyId) ?? STRATEGIES[0]
  const transparencyProduct = PRODUCTS.find((p) => p.id === transparencyId) ?? PRODUCTS[0]

  const reserveCap = 4.5
  const boostCap = 16.0
  const reserveAbsorbed = Math.min(drawdownPct, reserveCap)
  const boostAbsorbed = Math.min(Math.max(drawdownPct - reserveCap, 0), boostCap)
  const coreImpact = Math.max(drawdownPct - reserveCap - boostCap, 0)

  const copyAddress = (addr: string) => {
    navigator.clipboard?.writeText(addr)
    setCopiedAddr(addr)
    setTimeout(() => setCopiedAddr(null), 1800)
  }

  const openDapp = (
    prod: Product['id'] = 'vtUSD',
    tab: DappTab = 'testnet',
    scrollToQuests = false
  ) => {
    setDocsOpen(false)
    setDappInitialProduct(prod)
    setDappInitialTab(tab)
    setDappScrollToQuests(scrollToQuests)
    setDappOpen(true)
    const nextHash = scrollToQuests
      ? '#app/quests'
      : tab === 'points'
      ? '#app/points'
      : tab === 'ecosystem'
      ? '#app/ecosystem'
      : '#app'
    window.history.replaceState(null, '', nextHash)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const closeDapp = () => {
    setDappOpen(false)
    window.history.replaceState(null, '', '#')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const openDocs = (slug = 'overview') => {
    setDappOpen(false)
    setDocsInitialSlug(slug)
    setDocsOpen(true)
    window.history.replaceState(null, '', `#docs/${slug}`)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const closeDocs = () => {
    if (isDocsSubdomain) {
      window.location.href = 'https://vantusfinance.app'
      return
    }
    setDocsOpen(false)
    window.history.replaceState(null, '', '#')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (docsOpen) {
    return (
      <DocsView
        initialSlug={docsInitialSlug}
        onOpenApp={isDocsSubdomain ? undefined : () => openDapp('vtUSD')}
        onOpenHome={closeDocs}
      />
    )
  }

  if (dappOpen) {
    return (
      <DappView
        initialProduct={dappInitialProduct}
        initialTab={dappInitialTab}
        scrollToQuests={dappScrollToQuests}
        onExit={closeDapp}
      />
    )
  }

  const usdProduct = PRODUCTS[0]

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f3ef] text-[#0d0d0f] selection:bg-[#5b3df5] selection:text-white">
      {/* Clean Sticky Light Navbar */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-[#0d0d0f]/12 bg-[#f4f3ef]/95 shadow-[0_6px_24px_rgba(13,13,15,0.06)] backdrop-blur-xl'
            : 'border-[#0d0d0f]/8 bg-[#f4f3ef]/85 backdrop-blur-md'
        }`}
      >
        <div className="container-page flex h-16 items-center justify-between">
          <a href="#" className="text-[#0d0d0f]">
            <VantusLogo />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5c5c63] md:flex">
            <a href="#products" className="transition-colors hover:text-[#0d0d0f]">
              Vaults
            </a>
            <a href="#tranches" className="transition-colors hover:text-[#0d0d0f]">
              Core vs Boost
            </a>
            <a href="#protection" className="transition-colors hover:text-[#0d0d0f]">
              Waterfall
            </a>
            <a href="#transparency" className="transition-colors hover:text-[#0d0d0f]">
              Transparency
            </a>
            <a href="#roadmap" className="transition-colors hover:text-[#0d0d0f]">
              Roadmap
            </a>
            <button
              type="button"
              onClick={() => openDocs('overview')}
              className="inline-flex items-center gap-1 transition-colors hover:text-[#0d0d0f]"
            >
              Docs
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/vantusfinance/vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Vantus Finance on GitHub"
              title="vantusfinance on GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#fcfbf9] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
            >
              <GitHubLogoIcon className="h-4 w-4" />
            </a>
            <a
              href="https://x.com/Vantusfinance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Vantus on X"
              title="@Vantusfinance on X"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#fcfbf9] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
            >
              <XLogoIcon className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => openDapp('vtUSD')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0d0f] px-4 py-2 text-xs font-semibold text-[#f4f3ef] shadow-xs transition-colors hover:bg-[#5b3df5]"
            >
              Launch App
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-full border border-[#0d0d0f]/14 bg-[#fcfbf9] p-2 text-[#0d0d0f] hover:bg-[#ecebe6] md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-[#0d0d0f]/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-[#0d0d0f]/12 bg-[#fcfbf9] px-6 py-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <VantusLogo className="text-[#0d0d0f]" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full p-2 text-[#0d0d0f] hover:bg-[#ecebe6]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-5 text-base font-medium text-[#3b3b42]">
              <a href="#products" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0d0d0f]">
                Vaults
              </a>
              <a href="#tranches" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0d0d0f]">
                Core vs Boost
              </a>
              <a href="#protection" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0d0d0f]">
                Loss Waterfall
              </a>
              <a href="#transparency" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0d0d0f]">
                Transparency
              </a>
              <a href="#roadmap" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#0d0d0f]">
                Roadmap
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openDocs('overview')
                }}
                className="flex items-center justify-between text-left hover:text-[#0d0d0f]"
              >
                Documentation
                <ArrowUpRight className="h-4 w-4 text-[#5b3df5]" />
              </button>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://x.com/Vantusfinance"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
                >
                  <XLogoIcon className="h-4 w-4" />
                </a>
                <a
                  href="https://github.com/vantusfinance/vantusfinance"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
                >
                  <GitHubLogoIcon className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="mt-auto border-t border-[#0d0d0f]/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openDapp('vtUSD')
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0f] py-3 text-sm font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
              >
                Launch App
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* HERO SECTION — Warm Light Institutional + Ink Violet & Teal Accents */}
        <section className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24">
          {/* Soft breathing violet & teal paper glow + drifting grid */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full opacity-55 blur-3xl animate-glow-pulse"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(91,61,245,0.18) 0%, rgba(0,126,122,0.09) 55%, transparent 78%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.38] animate-grid-drift"
            style={{
              backgroundImage:
                'linear-gradient(rgba(13,13,15,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(13,13,15,0.055) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'radial-gradient(ellipse 75% 65% at 50% 35%, black 25%, transparent 80%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 opacity-30 animate-grid-sweep"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(91,61,245,0.12), rgba(0,126,122,0.08), transparent)',
            }}
          />

          <div className="container-page relative z-10">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              {/* Left Copy */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#5b3df5]/25 bg-[#5b3df5]/[0.08] px-3.5 py-1.5 text-xs font-semibold text-[#3f24cc]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5b3df5] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5b3df5]" />
                  </span>
                  <img
                    src="/logos/chain-ink.webp"
                    alt="Ink"
                    className="h-4 w-4 rounded-full object-cover"
                  />
                  <span>Native on Ink L2</span>
                </div>

                <h1 className="mt-6 text-4xl font-bold leading-[1.04] tracking-[-0.035em] text-[#0d0d0f] sm:text-5xl lg:text-[3.75rem]">
                  Structured Yield,{' '}
                  <span className="animate-gradient-flow bg-gradient-to-r from-[#5b3df5] via-[#007e7a] to-[#5b3df5] bg-clip-text text-transparent">
                    Built for Ink.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#4f4f56] sm:text-lg">
                  Asset-denominated ERC-4626 vaults that split risk into protected{' '}
                  <strong className="font-semibold text-[#0d0d0f]">Core</strong> yield and amplified{' '}
                  <strong className="font-semibold text-[#0d0d0f]">Boost</strong> yield — backed by
                  a three-layer onchain loss waterfall.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => openDapp(heroProduct.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d0d0f] px-6 py-3.5 text-sm font-semibold text-[#f4f3ef] shadow-[0_8px_24px_rgba(13,13,15,0.16)] transition-all hover:bg-[#5b3df5] sm:w-auto"
                  >
                    Launch Vantus App
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openDocs('overview')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#0d0d0f]/16 bg-[#fcfbf9] px-6 py-3.5 text-sm font-semibold text-[#0d0d0f] transition-colors hover:border-[#0d0d0f]/35 hover:bg-[#ecebe6] sm:w-auto"
                  >
                    Read Documentation
                    <ArrowUpRight className="h-4 w-4 text-[#5b3df5]" />
                  </button>
                </div>

                {/* Compact Live Stats Row */}
                <div className="mt-9 grid grid-cols-3 gap-3 border-t border-[#0d0d0f]/12 pt-6 sm:gap-5">
                  <div>
                    <div className="font-mono text-lg font-bold text-[#0d0d0f] sm:text-2xl">
                      $42.85M
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-[#5c5c63] sm:text-xs">
                      Target Launch TVL
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-bold text-[#007e7a] sm:text-2xl">
                      100.4%
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-[#5c5c63] sm:text-xs">
                      Onchain Backing
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-bold text-[#5b3df5] sm:text-2xl">
                      20.5%
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-[#5c5c63] sm:text-xs">
                      Buffer Ahead of Core
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Interactive Hero Vault Preview */}
              <div className="relative lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-[#0d0d0f]/14 bg-[#fcfbf9] p-4 shadow-[0_20px_60px_rgba(13,13,15,0.08)] sm:p-6">
                  {/* Top header bar */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0d0d0f]/12 bg-[#f4f3ef] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3b3b42]">
                      <Layers className="h-3 w-3 shrink-0 text-[#5b3df5]" />
                      3-Layer Strata
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#007e7a]/25 bg-[#007e7a]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#007e7a]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#007e7a] animate-pulse" />
                      Live Ink Rates
                    </span>
                  </div>

                  {/* Compact, uncropped 3D strata artwork with living float & pulse */}
                  <div className="relative mb-4 flex h-32 items-center justify-center overflow-hidden rounded-xl border border-[#0d0d0f]/10 bg-[#110c21] px-4 py-2 sm:h-40">
                    <div
                      className="pointer-events-none absolute inset-0 opacity-65 animate-glow-pulse"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, rgba(122,38,255,0.38) 0%, transparent 68%)',
                      }}
                    />
                    <img
                      src="/images/tranche-layers.webp"
                      alt="Vantus 3-layer tranche architecture"
                      className="relative z-10 h-full w-auto max-w-[78%] object-contain mix-blend-lighten animate-float-slow"
                      style={{ filter: 'saturate(1.25) contrast(1.12)' }}
                    />
                  </div>

                  {/* Clean Two-Row Selector: Asset Grid + Core/Boost Toggle */}
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      {PRODUCTS.map((p) => {
                        const active = p.id === heroProdId
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setHeroProdId(p.id)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                              active
                                ? 'bg-[#0d0d0f] text-[#f4f3ef] shadow-xs'
                                : 'border border-[#0d0d0f]/12 bg-[#f4f3ef] text-[#3b3b42] hover:border-[#0d0d0f]/30'
                            }`}
                          >
                            <TokenIcon id={p.id} size={16} />
                            {p.name}
                          </button>
                        )
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#0d0d0f]/12 bg-[#f4f3ef] p-1 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setHeroTranche('core')}
                        className={`rounded-lg py-1.5 transition-colors ${
                          heroTranche === 'core'
                            ? 'bg-[#007e7a] text-white shadow-2xs'
                            : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                        }`}
                      >
                        Core · Protected
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroTranche('boost')}
                        className={`rounded-lg py-1.5 transition-colors ${
                          heroTranche === 'boost'
                            ? 'bg-[#5b3df5] text-white shadow-2xs'
                            : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                        }`}
                      >
                        Boost · 1.8x Yield
                      </button>
                    </div>
                  </div>

                  {/* Live Rate Readout */}
                  <div className="mt-3.5 flex flex-col gap-4 rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <div className="text-xs font-medium text-[#5c5c63]">
                        {heroTranche === 'core'
                          ? 'Core Tranche (Protected)'
                          : 'Boost Tranche (1.8x Yield)'}
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono text-3xl font-bold tracking-tight text-[#0d0d0f] sm:text-4xl">
                          {(heroTranche === 'core'
                            ? heroProduct.seniorApyNow
                            : heroProduct.juniorApyNow
                          ).toFixed(2)}
                          %
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#007e7a]">APY</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-[#5c5c63]">
                        <span>
                          Token:{' '}
                          <strong className="font-semibold text-[#0d0d0f]">
                            {heroTranche === 'core'
                              ? heroProduct.seniorTicker
                              : heroProduct.juniorTicker}
                          </strong>
                        </span>
                        <span className="text-[#0d0d0f]/25">·</span>
                        <span>TVL {heroProduct.tvlUsd}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDapp(heroProduct.id)}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0d0d0f] px-4 py-3 text-xs font-bold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5] sm:w-auto sm:py-2.5"
                    >
                      Deposit {heroProduct.underlying}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENTO GRID VAULTS SHOWCASE */}
        <section id="products" className="relative border-t border-[#0d0d0f]/10 py-18 sm:py-24">
          <div className="container-page">
            <Reveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#5b3df5]">
                    Ink-Native Vaults
                  </span>
                  <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#0d0d0f] sm:text-4xl">
                    Three Flagship Product Families
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#5c5c63]">
                  Every asset supports 1:1 Base minting, protected Core yield, and amplified Boost
                  yield — redeemable on Ink with transparent cooldown queues.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {PRODUCTS.map((p, idx) => (
                <Reveal key={p.id} delay={idx * 90}>
                  <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6 shadow-[0_2px_12px_rgba(13,13,15,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#5b3df5]/50 hover:shadow-[0_14px_36px_rgba(91,61,245,0.10)]">
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
                      style={{
                        background:
                          idx === 0
                            ? 'linear-gradient(90deg, #5b3df5, #007e7a)'
                            : idx === 1
                              ? 'linear-gradient(90deg, #6d3cf5, #0284c7)'
                              : 'linear-gradient(90deg, #d97706, #5b3df5)',
                      }}
                    />

                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <TokenIcon id={p.id} size={42} />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-bold text-[#0d0d0f]">{p.name}</h3>
                              <span className="rounded-full border border-[#0d0d0f]/12 bg-[#f4f3ef] px-2 py-0.5 font-mono text-[10px] font-medium text-[#5c5c63]">
                                {p.underlying}
                              </span>
                            </div>
                            <p className="text-xs text-[#5c5c63]">{p.subtitle}</p>
                          </div>
                        </div>
                        <MiniSparkline color="#007e7a" points={SPARKLINES[p.id]} />
                      </div>

                      {/* Core vs Boost APY split */}
                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-[#007e7a]/22 bg-[#007e7a]/[0.06] p-3.5">
                          <div className="flex items-center justify-between text-[11px] font-medium text-[#007e7a]">
                            <span>Core</span>
                            <span className="font-mono">{p.seniorTicker}</span>
                          </div>
                          <div className="mt-1.5 font-mono text-2xl font-bold text-[#0d0d0f]">
                            {p.seniorApyNow.toFixed(2)}%
                          </div>
                          <div className="mt-0.5 text-[10px] text-[#4f6d6b]">Protected APY</div>
                        </div>

                        <div className="rounded-xl border border-[#5b3df5]/25 bg-[#5b3df5]/[0.07] p-3.5">
                          <div className="flex items-center justify-between text-[11px] font-medium text-[#5b3df5]">
                            <span>Boost</span>
                            <span className="font-mono">{p.juniorTicker}</span>
                          </div>
                          <div className="mt-1.5 font-mono text-2xl font-bold text-[#0d0d0f]">
                            {p.juniorApyNow.toFixed(2)}%
                          </div>
                          <div className="mt-0.5 text-[10px] text-[#5c4e8a]">1.8x Yield Share</div>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#0d0d0f]/10 pt-3.5 font-mono text-[11px]">
                        <div>
                          <div className="text-[10px] text-[#66666c]">TVL</div>
                          <div className="mt-0.5 font-semibold text-[#0d0d0f]">{p.tvlUsd}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#66666c]">Backing</div>
                          <div className="mt-0.5 font-semibold text-[#007e7a]">{p.backingRatio}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-[#66666c]">Unwind</div>
                          <div className="mt-0.5 font-semibold text-[#0d0d0f]">{p.cooldownHours}h</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openDapp(p.id)}
                        className="flex-1 rounded-xl bg-[#0d0d0f] py-2.5 text-xs font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
                      >
                        Deposit {p.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(p)}
                        className="rounded-xl border border-[#0d0d0f]/16 bg-[#f4f3ef] px-3.5 py-2.5 text-xs font-semibold text-[#0d0d0f] transition-colors hover:border-[#0d0d0f]/35 hover:bg-[#ecebe6]"
                      >
                        Simulate
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Wide Omnichain LayerZero V2 Bento Strip with living marquee */}
            <Reveal delay={120}>
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6 shadow-2xs">
                <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#5b3df5]/25 bg-[#5b3df5]/10 text-[#5b3df5]">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#0d0d0f]">
                          Omnichain Bridge via LayerZero V2 OFT
                        </h3>
                        <span className="rounded-full bg-[#007e7a]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#007e7a]">
                          16 Chains · 0% Slippage
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5c5c63]">
                        Move vtUSD, svtUSD, and vtUSDx seamlessly between Ink and major EVM + Solana
                        ecosystems.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Infinite scrolling chain marquee */}
                <div
                  className="mt-5 overflow-hidden"
                  style={{
                    maskImage:
                      'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
                  }}
                >
                  <div className="animate-marquee gap-2.5">
                    {[...SUPPORTED_CHAINS, ...SUPPORTED_CHAINS].map((c, idx) => (
                      <span
                        key={`${c.id}-${idx}`}
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#0d0d0f]/10 bg-[#f4f3ef] px-3 py-1.5 text-xs font-medium text-[#3b3b42]"
                      >
                        <ChainIcon chain={c.id} size={18} />
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* INTERACTIVE CORE VS BOOST COMPARISON */}
        <section id="tranches" className="border-t border-[#0d0d0f]/10 bg-[#ecebe6]/65 py-18 sm:py-24">
          <div className="container-page">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#007e7a]">
                    Pick Your Risk Layer
                  </span>
                  <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#0d0d0f] sm:text-4xl">
                    Base, Core, or Boost — Your Choice
                  </h2>
                </div>

                {/* Live Deposit Simulator Slider */}
                <div className="w-full max-w-md rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#5c5c63]">Simulate vtUSD Deposit</span>
                    <span className="font-mono text-base font-bold text-[#0d0d0f]">
                      ${simUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={250000}
                    step={1000}
                    value={simUsd}
                    onChange={(e) => setSimUsd(Number(e.target.value))}
                    className="mt-2.5 w-full cursor-pointer accent-[#5b3df5]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-[#66666c]">
                    <span>$1K</span>
                    <span>$50K</span>
                    <span>$125K</span>
                    <span>$250K</span>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Base */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6">
                <div>
                  <span className="rounded-full border border-[#0d0d0f]/12 bg-[#f4f3ef] px-2.5 py-1 font-mono text-[11px] font-medium text-[#5c5c63]">
                    Liquid Collateral
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-[#0d0d0f]">Base Token (vt*)</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5c5c63]">
                    Minted 1:1 against USDC, ETH, or kBTC on Ink. Designed for DeFi composability,
                    DEX routing, and instant transferability.
                  </p>
                </div>
                <div className="mt-6 border-t border-[#0d0d0f]/10 pt-4">
                  <div className="text-xs text-[#66666c]">Est. Annual Yield</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#0d0d0f]">$0 / yr</div>
                  <div className="mt-1 font-mono text-xs text-[#66666c]">0.00% APY · 1:1 Pegged</div>
                </div>
              </div>

              {/* Core */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#007e7a]/35 bg-[#fcfbf9] p-6 shadow-[0_10px_30px_rgba(0,126,122,0.08)]">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#007e7a]/25 bg-[#007e7a]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#007e7a]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Shielded by 20.5% Buffer
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-[#0d0d0f]">Core Tranche (svt*)</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4f4f56]">
                    Capital-preservation-first yield. Both the Protocol Reserve and Boost tranche
                    absorb drawdowns before Core principal is touched.
                  </p>
                </div>
                <div className="mt-6 border-t border-[#0d0d0f]/10 pt-4">
                  <div className="text-xs font-medium text-[#007e7a]">Est. Annual Yield (svtUSD)</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#007e7a]">
                    +${Math.round(simUsd * (usdProduct.seniorApyNow / 100)).toLocaleString('en-US')} / yr
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#5c5c63]">
                    {usdProduct.seniorApyNow.toFixed(2)}% APY · Priority 03 Loss
                  </div>
                </div>
              </div>

              {/* Boost */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#5b3df5]/40 bg-[#fcfbf9] p-6 shadow-[0_12px_36px_rgba(91,61,245,0.10)]">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#5b3df5]/30 bg-[#5b3df5]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5b3df5]">
                    <Sparkles className="h-3.5 w-3.5" />
                    1.8x Amplified Yield
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-[#0d0d0f]">Boost Tranche (vt*x)</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4f4f56]">
                    Captures an amplified share of net strategy yield in exchange for serving as the
                    second-loss buffer right behind Vantus Reserve.
                  </p>
                </div>
                <div className="mt-6 border-t border-[#0d0d0f]/10 pt-4">
                  <div className="text-xs font-medium text-[#5b3df5]">Est. Annual Yield (vtUSDx)</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#5b3df5]">
                    +${Math.round(simUsd * (usdProduct.juniorApyNow / 100)).toLocaleString('en-US')} / yr
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#5c5c63]">
                    {usdProduct.juniorApyNow.toFixed(2)}% APY · Priority 02 Loss
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* THREE-LAYER LOSS WATERFALL + STRESS TEST */}
        <section id="protection" className="border-t border-[#0d0d0f]/10 py-18 sm:py-24">
          <div className="container-page">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#5b3df5]">
                  Deterministic Onchain Waterfall
                </span>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#0d0d0f] sm:text-4xl">
                  Stress-Test the Protection Stack
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5c5c63]">
                  Drag the drawdown simulator below to see how{' '}
                  <span className="font-mono font-semibold text-[#0d0d0f]">
                    VantusTrancheManager.sol
                  </span>{' '}
                  absorbs losses strictly in order: Reserve Fund first, Boost second, Core last.
                </p>

                <div className="mt-6 rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 shadow-2xs">
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="drawdown-slider" className="text-xs font-medium text-[#5c5c63]">
                      Simulated Strategy Drawdown
                    </label>
                    <span className="font-mono text-2xl font-bold text-[#0d0d0f]">
                      -{drawdownPct.toFixed(1)}%
                    </span>
                  </div>
                  <input
                    id="drawdown-slider"
                    type="range"
                    min={0}
                    max={25}
                    step={0.5}
                    value={drawdownPct}
                    onChange={(e) => setDrawdownPct(Number(e.target.value))}
                    className="mt-3 w-full cursor-pointer accent-[#5b3df5]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[11px] text-[#66666c]">
                    <span>0%</span>
                    <span>4.5% Reserve</span>
                    <span>20.5% +Boost</span>
                    <span>25%</span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#0d0d0f]/10 pt-4 text-sm font-semibold">
                    <span className="text-[#3b3b42]">Core Tranche (svt*) Impact</span>
                    <span
                      className={`font-mono ${
                        coreImpact === 0 ? 'text-[#007e7a]' : 'text-[#b91c1c]'
                      }`}
                    >
                      {coreImpact === 0 ? '0.0% · Fully Protected' : `-${coreImpact.toFixed(1)}%`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                {[
                  {
                    num: '01',
                    title: 'Protocol Reserve Fund',
                    tag: 'First-Loss · 4.5% TVL',
                    desc: 'Vantus-owned capital absorbs losses first before any user tranche is affected.',
                    absorbed: reserveAbsorbed,
                    cap: reserveCap,
                    barColor: 'bg-amber-500',
                  },
                  {
                    num: '02',
                    title: 'Boost Tranche (vt*x)',
                    tag: 'Second-Loss · 16.0% TVL',
                    desc: 'Absorbs overflow beyond the Reserve Fund in exchange for 1.8x yield share.',
                    absorbed: boostAbsorbed,
                    cap: boostCap,
                    barColor: 'bg-[#5b3df5]',
                  },
                  {
                    num: '03',
                    title: 'Core Tranche (svt*)',
                    tag: 'Protected Yield · 79.5% TVL',
                    desc: 'Impacted only if both the Reserve Fund and entire Boost tranche are fully depleted.',
                    absorbed: coreImpact,
                    cap: 79.5,
                    barColor: 'bg-[#007e7a]',
                  },
                ].map((layer) => {
                  const pctUsed = Math.min(100, (layer.absorbed / layer.cap) * 100)
                  const isHit = layer.absorbed > 0
                  return (
                    <div
                      key={layer.num}
                      className={`rounded-2xl border p-5 transition-colors ${
                        isHit
                          ? 'border-[#5b3df5]/45 bg-[#fcfbf9] shadow-sm'
                          : 'border-[#0d0d0f]/10 bg-[#fcfbf9]/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#5b3df5]/12 font-mono text-xs font-bold text-[#5b3df5]">
                            {layer.num}
                          </span>
                          <h3 className="text-base font-bold text-[#0d0d0f]">{layer.title}</h3>
                        </div>
                        <span className="font-mono text-xs text-[#5c5c63]">{layer.tag}</span>
                      </div>
                      <p className="mt-2.5 text-sm text-[#5c5c63]">{layer.desc}</p>
                      <div className="mt-4">
                        <div className="flex justify-between font-mono text-xs">
                          <span className="text-[#5c5c63]">
                            Absorbed: {layer.absorbed.toFixed(1)}% / {layer.cap}%
                          </span>
                          <span className="font-semibold text-[#0d0d0f]">
                            {pctUsed.toFixed(0)}% utilized
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#0d0d0f]/10">
                          <div
                            className={`h-full rounded-full transition-all duration-300 bar-shimmer-overlay ${layer.barColor}`}
                            style={{ width: `${pctUsed}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* STRATEGY ENGINE & ONCHAIN TRANSPARENCY */}
        <section id="transparency" className="border-t border-[#0d0d0f]/10 bg-[#ecebe6]/65 py-18 sm:py-24">
          <div className="container-page">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Adaptive Strategy Engine */}
              <div className="rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6 shadow-2xs lg:col-span-6">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#5b3df5]">
                  Yield Engine
                </span>
                <h2 className="mt-2 text-2xl font-bold text-[#0d0d0f]">Adaptive Ink Strategies</h2>
                <p className="mt-2 text-sm text-[#5c5c63]">
                  Capital rotates dynamically across market-neutral venues with hard risk limits.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {STRATEGIES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveStrategyId(s.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        s.id === activeStrategyId
                          ? 'bg-[#0d0d0f] text-[#f4f3ef]'
                          : 'border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#4f4f56] hover:border-[#0d0d0f]/30'
                      }`}
                    >
                      {s.name} · {s.share}%
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0d0d0f]">{activeStrategy.name}</h3>
                    <span className="font-mono text-sm font-bold text-[#007e7a]">
                      {activeStrategy.share}% Target
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#4f4f56]">
                    {activeStrategy.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-md border border-[#0d0d0f]/10 bg-[#fcfbf9] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3b3b42]">
                      Control: {activeStrategy.riskControl}
                    </span>
                  </div>
                </div>

                {/* 3 Compact Security Pillars */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { icon: KeyRound, title: 'MPC Custody', sub: 'Multi-party signing' },
                    { icon: Lock, title: 'OZ v5.1', sub: 'Role-gated vaults' },
                    { icon: Activity, title: '24/7 Guard', sub: 'Peg & NAV alerts' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-3 rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3 sm:block"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#5b3df5]" />
                        <div className="sm:mt-2">
                          <div className="text-xs font-bold text-[#0d0d0f]">{item.title}</div>
                          <div className="text-[11px] text-[#5c5c63]">{item.sub}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Right: Live Onchain Transparency */}
              <div className="rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6 shadow-2xs lg:col-span-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#007e7a]">
                      Real-Time Proof
                    </span>
                    <h2 className="mt-1 text-2xl font-bold text-[#0d0d0f]">Onchain Transparency</h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {PRODUCTS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setTransparencyId(p.id)}
                        className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition-all ${
                          p.id === transparencyId
                            ? 'bg-[#0d0d0f] text-[#f4f3ef]'
                            : 'border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#5c5c63] hover:border-[#0d0d0f]/30'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Copyable Ink Addresses */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Strategy Wallet (Ink)', addr: transparencyProduct.strategyWallet },
                    { label: 'ERC-4626 Vault (Ink)', addr: transparencyProduct.vaultContract },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-[10px] font-medium uppercase tracking-wider text-[#66666c]">
                          {item.label}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-semibold text-[#0d0d0f]">
                          {item.addr.slice(0, 10)}…{item.addr.slice(-6)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyAddress(item.addr)}
                        className="rounded-lg p-1.5 text-[#5c5c63] hover:bg-[#0d0d0f]/8 hover:text-[#0d0d0f]"
                        aria-label={`Copy ${item.label}`}
                      >
                        {copiedAddr === item.addr ? (
                          <Check className="h-3.5 w-3.5 text-[#007e7a]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Holdings Breakdown */}
                <div className="mt-5 space-y-3">
                  {transparencyProduct.holdings.map((h) => (
                    <div key={h.venue} className="rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                        <div>
                          <span className="font-semibold text-[#0d0d0f]">{h.venue}</span>
                          <span className="ml-1.5 text-[#5c5c63]">· {h.strategy}</span>
                        </div>
                        <span className="font-mono font-semibold text-[#007e7a]">
                          {h.allocationPct}% · {h.chain}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0d0d0f]/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#007e7a] bar-shimmer-overlay"
                          style={{ width: `${h.allocationPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROTOCOL ROADMAP */}
        <section id="roadmap" className="border-t border-[#0d0d0f]/10 bg-[#f4f3ef] py-18 sm:py-24">
          <div className="container-page">
            <Reveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#5b3df5]/25 bg-[#5b3df5]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5b3df5]">
                    Protocol Roadmap
                  </div>
                  <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#0d0d0f] sm:text-4xl">
                    Path from Ink Sepolia to Mainnet Genesis.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-[#5c5c63] sm:text-base">
                    A phased rollout prioritizing on-chain stress testing, independent security audits,
                    and deep DeFi composability across the Ink L2 ecosystem.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDapp('vtUSD', 'testnet', true)}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0d0d0f]/15 bg-[#fcfbf9] px-4 py-2 text-xs font-semibold text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:text-[#5b3df5]"
                >
                  Join Phase 1 Quests
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Phase 1 */}
              <Reveal delay={60}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#5b3df5]/35 bg-[#fcfbf9] p-6 shadow-[0_12px_36px_rgba(91,61,245,0.08)]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#5b3df5]">
                        Phase 01
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#007e7a]/30 bg-[#007e7a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#007e7a]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#007e7a] animate-pulse" />
                        Live Now
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#0d0d0f]">
                      Ink Sepolia Testnet
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5c5c63]">
                      End-to-end public testnet validating multi-asset minting, Core &amp; Boost
                      tranches, and cooldown redemptions on Ink Sepolia.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-xs text-[#3b3b42]">
                      {[
                        '15 smart contracts live across vtUSD, vtETH & vtBTC',
                        'One-click on-chain faucets (tUSDC, tWETH, tkBTC)',
                        'Privy login with automatic embedded EVM wallets',
                        'On-chain Testnet Quests, Early Badges & Season 1 Points',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007e7a]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 border-t border-[#0d0d0f]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => openDapp('vtUSD', 'testnet', false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5b3df5] hover:text-[#0d0d0f]"
                    >
                      Open Ink Sepolia Testnet
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Reveal>

              {/* Phase 2 */}
              <Reveal delay={120}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#66666c]">
                        Phase 02
                      </span>
                      <span className="rounded-full border border-[#5b3df5]/25 bg-[#5b3df5]/8 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#5b3df5]">
                        Next Up
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#0d0d0f]">
                      Security Audits &amp; Risk Calibration
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5c5c63]">
                      Hardening vault accounting, tranche loss-waterfall logic, and Reserve Fund
                      parameters prior to mainnet capital deployment.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-xs text-[#3b3b42]">
                      {[
                        'Independent smart contract security audits',
                        'Tranche parameter & 1.8x Boost weighting calibration',
                        'Reserve Fund sizing & drawdown stress simulations',
                        'Public bug bounty & institutional multisig governance',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5b3df5]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 border-t border-[#0d0d0f]/8 pt-4 font-mono text-[11px] text-[#66666c]">
                    Pre-Mainnet Hardening
                  </div>
                </div>
              </Reveal>

              {/* Phase 3 */}
              <Reveal delay={180}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#66666c]">
                        Phase 03
                      </span>
                      <span className="rounded-full border border-[#0d0d0f]/15 bg-[#f4f3ef] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#3b3b42]">
                        Mainnet
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#0d0d0f]">
                      Ink Mainnet Genesis &amp; Composability
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5c5c63]">
                      Production launch on Ink L2 Mainnet with ERC-4626 tranche liquidity plugged
                      into the broader Ink DeFi ecosystem.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-xs text-[#3b3b42]">
                      {[
                        'Mainnet deployment of vtUSD, vtETH & vtBTC vaults',
                        'Season 1 Points & Early Pioneer Genesis recognition',
                        'Target integrations across lending, DEX LPs & fixed yield',
                        'Real-time Proof of Reserve & institutional onboarding',
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d0d0f]/45" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 border-t border-[#0d0d0f]/8 pt-4 font-mono text-[11px] text-[#66666c]">
                    Ink L2 Production Launch
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* CONTRAST CHARCOAL + INK VIOLET CTA BANNER */}
        <section className="py-18">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-3xl border border-[#0d0d0f]/15 bg-[#1b1b1e] p-8 shadow-[0_20px_50px_rgba(13,13,15,0.14)] sm:p-12">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-40 blur-3xl animate-glow-pulse"
                style={{ background: 'radial-gradient(circle, #5b3df5 0%, transparent 70%)' }}
              />
              <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white">
                    <Zap className="h-3.5 w-3.5 text-[#4fc7bf]" />
                    Sub-Second Finality on Ink L2
                  </div>
                  <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                    Put your Ink assets to work today.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-[#c7c6c1] sm:text-base">
                    Mint 1:1 Base tokens or enter Core &amp; Boost ERC-4626 vaults directly on Ink.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openDapp('vtUSD')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#fcfbf9] px-6 py-3.5 text-sm font-bold text-[#0d0d0f] shadow-lg transition-colors hover:bg-[#5b3df5] hover:text-white"
                  >
                    Open Vantus App
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openDocs('overview')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    Explore Docs
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* CLEAN LIGHT FOOTER */}
      <footer className="border-t border-[#0d0d0f]/12 bg-[#fcfbf9] py-14 text-sm text-[#5c5c63]">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
            <div className="md:col-span-1">
              <VantusLogo className="text-[#0d0d0f]" />
              <p className="mt-3 text-xs leading-relaxed text-[#66666c]">
                Institutional structured tranche yield protocol engineered natively for Ink L2.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0d0d0f]">
                Products
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                {PRODUCTS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => openDapp(p.id)}
                      className="transition-colors hover:text-[#0d0d0f]"
                    >
                      {p.name} ({p.seniorTicker} / {p.juniorTicker})
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0d0d0f]">
                Quests &amp; Points
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => openDapp('vtUSD', 'testnet', true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#5b3df5] transition-colors hover:text-[#0d0d0f]"
                  >
                    Testnet Quests &amp; Badge
                    <span className="rounded bg-[#5b3df5]/12 px-1.5 py-0.5 font-mono text-[9px] font-bold">
                      NEW
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDapp('vtUSD', 'points', false)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0d0d0f] transition-colors hover:text-[#5b3df5]"
                  >
                    Points Leaderboard
                    <span className="rounded bg-[#007e7a]/12 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#007e7a]">
                      S1
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDapp('vtUSD', 'testnet', false)}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Ink Sepolia Faucet
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDapp('vtUSD', 'ecosystem', false)}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Ecosystem Integrations
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0d0d0f]">
                Resources
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => openDocs('overview')}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Documentation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDocs('audits')}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Audits &amp; Security
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDocs('contracts')}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Ink Contracts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openDocs('brand-kit')}
                    className="transition-colors hover:text-[#0d0d0f]"
                  >
                    Brand Kit
                  </button>
                </li>
                <li>
                  <a href="#roadmap" className="transition-colors hover:text-[#0d0d0f]">
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0d0d0f]">
                Network &amp; Social
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a
                    href="https://explorer.inkonchain.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0d0d0f]"
                  >
                    Ink Block Explorer
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li className="flex items-center gap-2 pt-1">
                  <a
                    href="https://x.com/Vantusfinance"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    title="@Vantusfinance on X"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
                  >
                    <XLogoIcon className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="https://github.com/vantusfinance/vantusfinance"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    title="vantusfinance on GitHub"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0d0d0f]/14 bg-[#f4f3ef] text-[#0d0d0f] transition-colors hover:border-[#5b3df5]/50 hover:text-[#5b3df5]"
                  >
                    <GitHubLogoIcon className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#0d0d0f]/10 pt-6 text-xs text-[#66666c] sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Vantus Protocol. Native on Ink L2.</span>
            <span>Indicative strategy rates. Variable APY. Not financial advice.</span>
          </div>
        </div>
      </footer>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  )
}

export default App
