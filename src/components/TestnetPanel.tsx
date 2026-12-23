import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Droplets,
  Wallet,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Layers,
  Award,
  Sparkles,
  Share2,
  ShieldCheck,
} from 'lucide-react'
import type { Address } from 'viem'
import {
  TESTNET_SUITES,
  EXPLORER_URL,
  fetchAllOnchainStates,
  claimTestnetFaucet,
  depositOnchain,
  withdrawOnchain,
  claimRedeemOnchain,
  type TestnetAssetId,
  type OnchainAllStates,
  type Eip1193Like,
} from '../lib/inkSepolia'
import { INK_SEPOLIA } from '../hooks/useInkWallet'
import { ChainIcon, TrancheTokenIcon, UnderlyingIcon } from './Icons'

interface TestnetPanelProps {
  walletAddress: string | null
  chainId: number | null
  onConnect: () => void
  onSwitchSepolia: () => void
  getEthereumProvider: () => Promise<Eip1193Like | null>
}

const ASSET_IDS: TestnetAssetId[] = ['vtUSD', 'vtETH', 'vtBTC']
const BADGE_STORAGE_PREFIX = 'vantus_early_badge_v1_'

function formatToken(n: number, assetId: TestnetAssetId) {
  const maxFrac = assetId === 'vtUSD' ? 2 : assetId === 'vtETH' ? 4 : 5
  return n.toLocaleString(undefined, { maximumFractionDigits: maxFrac })
}

export function TestnetPanel({
  walletAddress,
  chainId,
  onConnect,
  onSwitchSepolia,
  getEthereumProvider,
}: TestnetPanelProps) {
  const [assetId, setAssetId] = useState<TestnetAssetId>('vtUSD')
  const [allStates, setAllStates] = useState<OnchainAllStates | null>(null)
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit')
  const [tranche, setTranche] = useState<'base' | 'core' | 'boost'>('core')
  const [amount, setAmount] = useState('1000')
  const [busyMsg, setBusyMsg] = useState<string | null>(null)
  const [lastTx, setLastTx] = useState<{ label: string; hash: string } | null>(null)
  const [errMsg, setErrMsg] = useState<string | null>(null)
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null)
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000))
  const [badgeClaimed, setBadgeClaimed] = useState(false)

  const suite = TESTNET_SUITES[assetId]
  const state = allStates?.[assetId] ?? null
  const isOnSepolia = chainId === INK_SEPOLIA.chainIdDec

  useEffect(() => {
    if (!walletAddress) {
      setBadgeClaimed(false)
      return
    }
    try {
      setBadgeClaimed(localStorage.getItem(`${BADGE_STORAGE_PREFIX}${walletAddress.toLowerCase()}`) === '1')
    } catch {
      setBadgeClaimed(false)
    }
  }, [walletAddress])

  const handleSelectAsset = (nextId: TestnetAssetId) => {
    setAssetId(nextId)
    setAmount(TESTNET_SUITES[nextId].defaultDeposit)
    setErrMsg(null)
  }

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const next = await fetchAllOnchainStates((walletAddress as Address | null) ?? null)
      setAllStates(next)
    } catch {
      // keep previous state on transient RPC error
    } finally {
      setLoading(false)
    }
  }, [walletAddress])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  const copyAddr = (addr: string) => {
    navigator.clipboard?.writeText(addr)
    setCopiedAddr(addr)
    setTimeout(() => setCopiedAddr(null), 1600)
  }

  const ensureReady = (): Address | null => {
    setErrMsg(null)
    if (!walletAddress) {
      onConnect()
      return null
    }
    if (!isOnSepolia) {
      onSwitchSepolia()
      return null
    }
    return walletAddress as Address
  }

  const handleFaucet = async () => {
    const acc = ensureReady()
    if (!acc) return
    setBusyMsg(`Claiming ${suite.faucetLabel} on Ink Sepolia…`)
    try {
      const provider = await getEthereumProvider()
      const hash = await claimTestnetFaucet(assetId, acc, provider)
      setLastTx({ label: `Claimed ${suite.faucetLabel}`, hash })
      await refresh()
    } catch (e: unknown) {
      setErrMsg(
        (e as { shortMessage?: string; message?: string })?.shortMessage ||
          'Faucet transaction failed or rejected.'
      )
    } finally {
      setBusyMsg(null)
    }
  }

  const handleAction = async () => {
    const acc = ensureReady()
    if (!acc) return
    const num = parseFloat(amount)
    if (!num || num <= 0) {
      setErrMsg('Enter a valid amount greater than 0.')
      return
    }
    try {
      const provider = await getEthereumProvider()
      if (mode === 'deposit') {
        const hash = await depositOnchain(
          assetId,
          acc,
          amount,
          tranche,
          (step) => setBusyMsg(step),
          provider
        )
        const ticker =
          tranche === 'base'
            ? suite.baseSymbol
            : tranche === 'core'
            ? suite.coreSymbol
            : suite.boostSymbol
        setLastTx({
          label: `Deposited ${formatToken(num, assetId)} ${suite.faucetSymbol} → ${ticker}`,
          hash,
        })
      } else {
        const hash = await withdrawOnchain(
          assetId,
          acc,
          amount,
          tranche,
          (step) => setBusyMsg(step),
          provider
        )
        setLastTx({
          label: `Requested ${formatToken(num, assetId)} ${suite.baseSymbol} redemption (60s cooldown)`,
          hash,
        })
      }
      await refresh()
    } catch (e: unknown) {
      setErrMsg(
        (e as { shortMessage?: string; message?: string })?.shortMessage ||
          'On-chain transaction failed or rejected.'
      )
    } finally {
      setBusyMsg(null)
    }
  }

  const handleClaimRedeem = async (requestId: number) => {
    const acc = ensureReady()
    if (!acc) return
    setBusyMsg(`Claiming ${suite.baseSymbol} redemption #${requestId}…`)
    try {
      const provider = await getEthereumProvider()
      const hash = await claimRedeemOnchain(assetId, acc, requestId, provider)
      setLastTx({ label: `Claimed ${suite.baseSymbol} redemption #${requestId} to wallet`, hash })
      await refresh()
    } catch (e: unknown) {
      setErrMsg(
        (e as { shortMessage?: string; message?: string })?.shortMessage ||
          'Claim transaction failed or rejected.'
      )
    } finally {
      setBusyMsg(null)
    }
  }

  // Live On-Chain Verified Quests across vtUSD, vtETH, vtBTC
  const questData = useMemo(() => {
    const states = allStates ? Object.values(allStates) : []
    const hasConnected = Boolean(walletAddress)
    const hasFaucetOrActivity = states.some(
      (s) => s.faucetBal > 0 || s.baseBal > 0 || s.coreBal > 0 || s.boostBal > 0 || s.requests.length > 0
    )
    const hasCore = states.some((s) => s.coreBal > 0)
    const hasBoost = states.some((s) => s.boostBal > 0)
    const hasCooldown = states.some((s) => s.requests.length > 0)
    const activeSuitesCount = states.filter(
      (s) => s.baseBal > 0 || s.coreBal > 0 || s.boostBal > 0
    ).length
    const hasMultiAsset = activeSuitesCount >= 2

    const quests = [
      {
        id: 'connect',
        title: 'Sign in with Privy or Connect Wallet',
        desc: 'Connect an EVM wallet or Privy embedded wallet on Ink Sepolia.',
        xp: 100,
        done: hasConnected,
      },
      {
        id: 'faucet',
        title: 'Claim Free Testnet Faucet',
        desc: 'Claim tUSDC, tWETH, or tkBTC on-chain from any Vantus faucet.',
        xp: 150,
        done: hasFaucetOrActivity,
      },
      {
        id: 'core',
        title: 'Deposit into Core Vault',
        desc: 'Mint svtUSD, svtETH, or svtBTC (protected structured tranche).',
        xp: 250,
        done: hasCore,
      },
      {
        id: 'boost',
        title: 'Deposit into Boost Vault',
        desc: 'Mint vtUSDx, vtETHx, or vtBTCx (1.8x boosted yield tranche).',
        xp: 300,
        done: hasBoost,
      },
      {
        id: 'cooldown',
        title: 'Test 60s Cooldown Redemption',
        desc: 'Submit at least one on-chain withdrawal request on Ink Sepolia.',
        xp: 200,
        done: hasCooldown,
      },
      {
        id: 'multi',
        title: 'Multi-Asset Pioneer (2+ Vault Suites)',
        desc: 'Hold live testnet positions across at least 2 of vtUSD, vtETH, vtBTC.',
        xp: 400,
        done: hasMultiAsset,
      },
    ]

    const totalXp = quests.reduce((acc, q) => acc + q.xp, 0)
    const earnedXp = quests.reduce((acc, q) => acc + (q.done ? q.xp : 0), 0)
    const completedCount = quests.filter((q) => q.done).length
    const tier =
      earnedXp >= 1000
        ? 'Gold Pioneer'
        : earnedXp >= 650
        ? 'Silver Strategist'
        : earnedXp >= 250
        ? 'Bronze Early Tester'
        : 'Unranked'

    return { quests, totalXp, earnedXp, completedCount, tier, canClaimBadge: earnedXp >= 250 }
  }, [allStates, walletAddress])

  const handleClaimBadge = () => {
    if (!walletAddress) {
      onConnect()
      return
    }
    try {
      localStorage.setItem(`${BADGE_STORAGE_PREFIX}${walletAddress.toLowerCase()}`, '1')
    } catch {
      // ignore storage errors
    }
    setBadgeClaimed(true)
  }

  const shareText = encodeURIComponent(
    `Just earned the ${questData.tier} Badge (${questData.earnedXp} XP) on the @Vantusfinance Ink Sepolia Testnet! Testing live vtUSD, vtETH & vtBTC Core/Boost vaults on Ink L2.\n\nTry it: https://vantusfinance.app/#app`
  )

  const availableBalance =
    mode === 'deposit'
      ? state?.faucetBal ?? 0
      : tranche === 'base'
      ? state?.baseBal ?? 0
      : tranche === 'core'
      ? state?.coreBal ?? 0
      : state?.boostBal ?? 0

  const contractList = [
    { label: `Mock Faucet (${suite.faucetSymbol})`, address: suite.contracts.faucetToken },
    { label: `VantusBaseToken (${suite.baseSymbol})`, address: suite.contracts.baseToken },
    { label: `Core Tranche Vault (${suite.coreSymbol})`, address: suite.contracts.coreVault },
    { label: `Boost Tranche Vault (${suite.boostSymbol})`, address: suite.contracts.boostVault },
    { label: `VantusTrancheManager (${suite.id})`, address: suite.contracts.manager },
  ]

  return (
    <div className="space-y-6">
      {/* Live Ink Sepolia Header Banner */}
      <div className="rounded-xl border border-[#007e7a]/30 bg-[#fcfbf9] p-5 shadow-[0_6px_24px_rgba(0,126,122,0.06)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#5b3df5]/20 bg-[#5b3df5]/10">
              <ChainIcon chain="ink" size={24} />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#007e7a]/25 bg-[#007e7a]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#007e7a]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#007e7a] animate-pulse" />
                Live On-Chain · Ink Sepolia Testnet · vtUSD / vtETH / vtBTC
              </div>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[#0d0d0f]">
                Vantus Multi-Asset Testnet &amp; Early Tester Quests
              </h2>
              <p className="mt-0.5 text-xs text-[#66666c]">
                All 15 Vantus contracts (<span className="font-mono">vtUSD</span>,{' '}
                <span className="font-mono">vtETH</span>, <span className="font-mono">vtBTC</span>)
                are live on Ink Sepolia. Claim free faucet tokens, test Core/Boost vaults, and
                unlock your Early Tester Badge.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!walletAddress ? (
              <button
                type="button"
                onClick={onConnect}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0d0d0f] px-4 py-2 text-xs font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5]"
              >
                <Wallet className="h-3.5 w-3.5" />
                Sign In / Connect
              </button>
            ) : !isOnSepolia ? (
              <button
                type="button"
                onClick={onSwitchSepolia}
                className="inline-flex items-center gap-2 rounded-lg bg-[#5b3df5] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#492ce0]"
              >
                Switch to Ink Sepolia
              </button>
            ) : (
              <button
                type="button"
                disabled={Boolean(busyMsg)}
                onClick={handleFaucet}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#007e7a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#006663] disabled:opacity-50"
              >
                <Droplets className="h-3.5 w-3.5" />
                Claim {suite.faucetLabel}
              </button>
            )}
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0d0d0f]/15 bg-[#f4f3ef] px-3 py-2 text-xs font-medium text-[#0d0d0f] hover:border-[#5b3df5]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Multi-Asset Suite Switcher */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {ASSET_IDS.map((id) => {
            const cfg = TESTNET_SUITES[id]
            const st = allStates?.[id]
            const active = assetId === id
            const userPos = (st?.baseBal ?? 0) + (st?.coreBal ?? 0) + (st?.boostBal ?? 0)
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectAsset(id)}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-[#5b3df5] bg-[#5b3df5]/[0.06] shadow-[0_2px_12px_rgba(91,61,245,0.10)]'
                    : 'border-[#0d0d0f]/10 bg-[#f4f3ef]/70 hover:border-[#0d0d0f]/25'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UnderlyingIcon symbol={cfg.underlyingSymbol} size={24} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#0d0d0f]">{cfg.id}</span>
                      <span className="hidden sm:inline rounded bg-[#007e7a]/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#007e7a]">
                        LIVE
                      </span>
                    </div>
                    <div className="truncate font-mono text-[10px] text-[#66666c]">
                      {cfg.coreSymbol} / {cfg.boostSymbol}
                    </div>
                  </div>
                </div>
                <div className="hidden md:block text-right font-mono text-[11px]">
                  <div className="font-semibold text-[#0d0d0f]">
                    {formatToken(userPos, id)}
                  </div>
                  <div className="text-[10px] text-[#66666c]">your pos</div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected Suite On-Chain Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#0d0d0f]/8 pt-4 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-[#66666c]">Total {suite.baseSymbol} Supply</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-[#0d0d0f]">
              {state ? formatToken(state.totalBaseSupply, assetId) : '—'}{' '}
              <span className="text-xs font-normal text-[#66666c]">{suite.baseSymbol}</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#66666c]">Core Vault ({suite.coreSymbol})</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-[#007e7a]">
              {state ? formatToken(state.coreTotalAssets, assetId) : '—'}{' '}
              <span className="text-xs font-normal text-[#66666c]">{suite.baseSymbol}</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#66666c]">Boost Vault ({suite.boostSymbol})</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-[#5b3df5]">
              {state ? formatToken(state.boostTotalAssets, assetId) : '—'}{' '}
              <span className="text-xs font-normal text-[#66666c]">{suite.baseSymbol}</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#66666c]">Testnet Cooldown</div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-[#0d0d0f]">
              {state ? `${state.cooldownSeconds}s` : '60s'}{' '}
              <span className="text-xs font-normal text-[#66666c]">on-chain</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-column On-Chain Interaction + Live Balances */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live On-Chain Form */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5 sm:p-6">
            {/* Mode toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[#0d0d0f]/12 bg-[#f4f3ef] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('deposit')
                    setErrMsg(null)
                  }}
                  className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'deposit'
                      ? 'bg-[#0d0d0f] text-[#f4f3ef]'
                      : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                  }`}
                >
                  Deposit ({suite.faucetSymbol} → Vault)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('withdraw')
                    setErrMsg(null)
                  }}
                  className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'withdraw'
                      ? 'bg-[#0d0d0f] text-[#f4f3ef]'
                      : 'text-[#5c5c63] hover:text-[#0d0d0f]'
                  }`}
                >
                  Withdraw (60s Cooldown)
                </button>
              </div>
              <a
                href={`${EXPLORER_URL}/address/${suite.contracts.baseToken}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5b3df5] hover:underline"
              >
                Explorer
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Tranche Selector */}
            <div className="mt-5">
              <label className="text-xs font-medium text-[#66666c]">
                {mode === 'deposit' ? 'Select On-Chain Output Token' : 'Select Position to Withdraw'}
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'base', symbol: suite.baseSymbol, label: 'Base 1:1', kind: 'base' as const },
                    { id: 'core', symbol: suite.coreSymbol, label: 'Core · Protected', kind: 'senior' as const },
                    { id: 'boost', symbol: suite.boostSymbol, label: 'Boost · 1.8x', kind: 'junior' as const },
                  ] as const
                ).map((item) => {
                  const active = tranche === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTranche(item.id)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[#5b3df5] bg-[#5b3df5]/5 shadow-[0_2px_10px_rgba(91,61,245,0.08)]'
                          : 'border-[#0d0d0f]/12 bg-[#f4f3ef]/60 hover:border-[#0d0d0f]/25'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <TrancheTokenIcon productId={suite.productId} kind={item.kind} size={22} />
                        <span className="font-mono text-xs font-bold text-[#0d0d0f]">
                          {item.symbol}
                        </span>
                      </div>
                      <div className="mt-1.5 text-[11px] text-[#66666c]">{item.label}</div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Amount Input */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#66666c]">
                  {mode === 'deposit'
                    ? `Deposit Amount (${suite.faucetSymbol})`
                    : `Withdraw Amount (${
                        tranche === 'base'
                          ? suite.baseSymbol
                          : tranche === 'core'
                          ? suite.coreSymbol
                          : suite.boostSymbol
                      })`}
                </span>
                <span className="font-mono text-[11px] text-[#66666c]">
                  Balance:{' '}
                  <span className="font-semibold text-[#0d0d0f]">
                    {formatToken(availableBalance, assetId)}
                  </span>
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#0d0d0f]/16 bg-[#f4f3ef] px-3.5 py-2.5 focus-within:border-[#5b3df5]">
                <UnderlyingIcon symbol={suite.underlyingSymbol} size={22} />
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent font-mono text-lg font-semibold text-[#0d0d0f] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setAmount(String(availableBalance || 0))}
                  className="rounded-md border border-[#0d0d0f]/15 bg-[#fcfbf9] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5b3df5] hover:border-[#5b3df5]"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Status / Error / Last Tx */}
            {busyMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#5b3df5]/25 bg-[#5b3df5]/8 px-3.5 py-2.5 text-xs text-[#5b3df5]">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>{busyMsg}</span>
              </div>
            )}

            {errMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#a8343f]/30 bg-[#a8343f]/8 px-3.5 py-2.5 text-xs text-[#a8343f]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errMsg}</span>
              </div>
            )}

            {lastTx && !busyMsg && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-[#007e7a]/30 bg-[#007e7a]/8 px-3.5 py-2.5 text-xs text-[#007e7a]">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="truncate font-medium">{lastTx.label}</span>
                </div>
                <a
                  href={`${EXPLORER_URL}/tx/${lastTx.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-mono font-semibold underline"
                >
                  View Tx
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="button"
              disabled={Boolean(busyMsg)}
              onClick={handleAction}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0d0d0f] px-5 py-3 text-sm font-semibold text-[#f4f3ef] transition-colors hover:bg-[#5b3df5] disabled:opacity-50"
            >
              {!walletAddress ? (
                <>
                  <Wallet className="h-4 w-4" />
                  Sign In with Privy / Connect Wallet
                </>
              ) : !isOnSepolia ? (
                <>Switch to Ink Sepolia</>
              ) : mode === 'deposit' ? (
                <>
                  Execute On-Chain Deposit ({suite.id})
                  <ArrowUpRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Request On-Chain Withdrawal ({suite.id})
                  <Clock className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {/* Live On-Chain Cooldown Queue */}
          <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0d0d0f]">
                <Clock className="h-4 w-4 text-[#5b3df5]" />
                On-Chain Cooldown Queue ({suite.baseSymbol})
              </div>
              <span className="font-mono text-[11px] text-[#66666c]">
                {state?.requests.filter((r) => !r.claimed).length ?? 0} pending
              </span>
            </div>

            {!walletAddress ? (
              <p className="mt-3 text-xs text-[#66666c]">
                Sign in with Privy or connect your wallet to view your on-chain cooldown redemption
                requests.
              </p>
            ) : !state || state.requests.length === 0 ? (
              <p className="mt-3 text-xs text-[#66666c]">
                No on-chain {suite.baseSymbol} withdrawal requests yet. Submit a withdrawal above to
                test the 60-second cooldown contract flow.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {state.requests.map((req) => {
                  const remaining = Math.max(0, req.unlockTime - nowSec)
                  const ready = remaining === 0
                  return (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0d0d0f]/10 bg-[#f4f3ef] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-mono font-semibold text-[#0d0d0f]">
                          #{req.id} · {formatToken(req.amount, assetId)} {suite.faucetSymbol}
                        </div>
                        <div className="text-[11px] text-[#66666c]">
                          {req.claimed
                            ? 'Claimed on-chain'
                            : ready
                            ? 'Cooldown elapsed — ready to claim'
                            : `Unlocking in ${remaining}s`}
                        </div>
                      </div>
                      {req.claimed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#007e7a]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#007e7a]">
                          <CheckCircle2 className="h-3 w-3" />
                          Claimed
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready || Boolean(busyMsg)}
                          onClick={() => handleClaimRedeem(req.id)}
                          className="rounded-lg bg-[#007e7a] px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-[#006663] disabled:opacity-40"
                        >
                          {ready ? `Claim ${suite.faucetSymbol}` : `${remaining}s`}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: User On-Chain Balances + Verified Contract Addresses */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-[#0d0d0f]">
                Your Ink Sepolia Balances ({suite.id})
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#007e7a]">
                Live RPC
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  label: `${suite.faucetSymbol} (Wallet)`,
                  val: state?.faucetBal ?? 0,
                  accent: 'text-[#0d0d0f]',
                  icon: <UnderlyingIcon symbol={suite.underlyingSymbol} size={20} />,
                },
                {
                  label: `${suite.baseSymbol} (Base)`,
                  val: state?.baseBal ?? 0,
                  accent: 'text-[#0d0d0f]',
                  icon: <TrancheTokenIcon productId={suite.productId} kind="base" size={20} />,
                },
                {
                  label: `${suite.coreSymbol} (Core Vault)`,
                  val: state?.coreBal ?? 0,
                  accent: 'text-[#007e7a]',
                  icon: <TrancheTokenIcon productId={suite.productId} kind="senior" size={20} />,
                },
                {
                  label: `${suite.boostSymbol} (Boost Vault)`,
                  val: state?.boostBal ?? 0,
                  accent: 'text-[#5b3df5]',
                  icon: <TrancheTokenIcon productId={suite.productId} kind="junior" size={20} />,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-lg border border-[#0d0d0f]/8 bg-[#f4f3ef] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    {row.icon}
                    <span className="text-xs font-medium text-[#0d0d0f]">{row.label}</span>
                  </div>
                  <span className={`font-mono text-sm font-semibold ${row.accent}`}>
                    {walletAddress ? formatToken(row.val, assetId) : '—'}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-[#5b3df5]/20 bg-[#5b3df5]/5 p-3 text-[11px] text-[#5c5c63]">
              Need Ink Sepolia ETH for gas? Get free testnet ETH from the{' '}
              <a
                href="https://inkonchain.com/faucet"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#5b3df5] underline"
              >
                official Ink Sepolia Faucet
              </a>
              .
            </div>
          </div>

          <div className="rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0d0d0f]">
              <Layers className="h-4 w-4 text-[#5b3df5]" />
              Deployed {suite.id} Contracts (Ink Sepolia)
            </div>
            <div className="mt-3 space-y-2">
              {contractList.map((c) => (
                <div
                  key={c.address}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#0d0d0f]/8 bg-[#f4f3ef] px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-medium text-[#0d0d0f]">{c.label}</div>
                    <div className="font-mono text-[10px] text-[#66666c]">
                      {c.address.slice(0, 10)}…{c.address.slice(-8)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copyAddr(c.address)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] hover:border-[#5b3df5] hover:text-[#5b3df5]"
                      title="Copy address"
                    >
                      {copiedAddr === c.address ? (
                        <Check className="h-3.5 w-3.5 text-[#007e7a]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={`${EXPLORER_URL}/address/${c.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#0d0d0f]/12 bg-[#fcfbf9] text-[#5c5c63] hover:border-[#5b3df5] hover:text-[#5b3df5]"
                      title="View on Ink Sepolia Explorer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TESTNET QUESTS & EARLY TESTER BADGE (On-Chain Verified) */}
      <div
        id="testnet-quests"
        className="scroll-mt-24 rounded-xl border border-[#5b3df5]/25 bg-[#fcfbf9] p-5 sm:p-6 shadow-[0_6px_28px_rgba(91,61,245,0.06)]"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#0d0d0f]/8 pb-5 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#5b3df5]/25 bg-[#5b3df5]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5b3df5]">
              <Sparkles className="h-3 w-3" />
              Season 0 · On-Chain Verified Quests
            </div>
            <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#0d0d0f]">
              Ink Sepolia Testnet Quests &amp; Early Tester Badge
            </h3>
            <p className="mt-0.5 text-xs text-[#66666c]">
              Quests auto-verify directly against your live Ink Sepolia contract balances across{' '}
              <span className="font-mono">vtUSD</span>, <span className="font-mono">vtETH</span>,
              and <span className="font-mono">vtBTC</span>.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] px-4 py-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#66666c]">
                Testnet XP
              </div>
              <div className="font-mono text-lg font-bold text-[#5b3df5]">
                {questData.earnedXp.toLocaleString()}{' '}
                <span className="text-xs font-normal text-[#66666c]">
                  / {questData.totalXp.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="h-8 w-px bg-[#0d0d0f]/12" />
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#66666c]">
                Completed
              </div>
              <div className="font-mono text-lg font-bold text-[#0d0d0f]">
                {questData.completedCount} / {questData.quests.length}
              </div>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#66666c]">
            <span>Progress to Gold Pioneer (1,000 XP)</span>
            <span className="font-semibold text-[#0d0d0f]">
              {Math.round((questData.earnedXp / questData.totalXp) * 100)}%
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#ecebe6]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5b3df5] to-[#007e7a] transition-all duration-500"
              style={{ width: `${Math.min(100, (questData.earnedXp / questData.totalXp) * 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Quest Checklist */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-8">
            {questData.quests.map((q) => (
              <div
                key={q.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  q.done
                    ? 'border-[#007e7a]/30 bg-[#007e7a]/[0.05]'
                    : 'border-[#0d0d0f]/10 bg-[#f4f3ef]/70'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      q.done
                        ? 'bg-[#007e7a] text-white'
                        : 'border border-[#0d0d0f]/20 bg-[#fcfbf9] text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0d0d0f]">{q.title}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#66666c]">{q.desc}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                    q.done
                      ? 'bg-[#007e7a]/15 text-[#007e7a]'
                      : 'bg-[#5b3df5]/10 text-[#5b3df5]'
                  }`}
                >
                  +{q.xp} XP
                </span>
              </div>
            ))}
          </div>

          {/* Early Tester Badge Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#5b3df5]/30 bg-gradient-to-br from-[#5b3df5]/[0.08] via-[#fcfbf9] to-[#007e7a]/[0.08] p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0d0f] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#f4f3ef]">
                  <Award className="h-3 w-3 text-[#a78bfa]" />
                  EARLY TESTER BADGE
                </span>
                {badgeClaimed && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#007e7a]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Claimed
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#5b3df5] text-white shadow-[0_6px_20px_rgba(91,61,245,0.35)]">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-base font-bold text-[#0d0d0f]">{questData.tier}</div>
                  <div className="font-mono text-[11px] text-[#66666c]">
                    {questData.earnedXp >= 250
                      ? 'Eligible for Ink Mainnet Genesis'
                      : 'Reach 250 XP to unlock badge'}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1 text-[11px] text-[#5c5c63]">
                <div className="flex justify-between font-mono">
                  <span>Bronze Early Tester</span>
                  <span className={questData.earnedXp >= 250 ? 'font-semibold text-[#007e7a]' : ''}>
                    250+ XP
                  </span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Silver Strategist</span>
                  <span className={questData.earnedXp >= 650 ? 'font-semibold text-[#007e7a]' : ''}>
                    650+ XP
                  </span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Gold Pioneer</span>
                  <span className={questData.earnedXp >= 1000 ? 'font-semibold text-[#007e7a]' : ''}>
                    1,000+ XP
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={!questData.canClaimBadge || badgeClaimed}
                onClick={handleClaimBadge}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5b3df5] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#492ce0] disabled:opacity-45"
              >
                <Award className="h-3.5 w-3.5" />
                {badgeClaimed
                  ? `${questData.tier} Badge Claimed`
                  : questData.canClaimBadge
                  ? `Claim ${questData.tier} Badge`
                  : 'Complete 2 Quests (250 XP) to Unlock'}
              </button>

              {questData.canClaimBadge && (
                <a
                  href={`https://x.com/intent/tweet?text=${shareText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#0d0d0f]/15 bg-[#fcfbf9] px-4 py-2 text-xs font-semibold text-[#0d0d0f] transition-colors hover:border-[#5b3df5] hover:text-[#5b3df5]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Badge on X
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
