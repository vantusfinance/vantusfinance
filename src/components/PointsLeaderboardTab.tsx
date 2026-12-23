import { useState, useEffect, useMemo } from 'react'
import {
  Trophy,
  Sparkles,
  Copy,
  Check,
  Share2,
  Users,
  Award,
  ArrowUpRight,
  Wallet,
  RefreshCw,
} from 'lucide-react'
import type { Address } from 'viem'
import { fetchAllOnchainStates, type OnchainAllStates } from '../lib/inkSepolia'

interface PointsLeaderboardTabProps {
  walletAddress: string | null
  userLabel: string | null
  onConnect: () => void
  onOpenQuests: () => void
}

interface LeaderboardEntry {
  rank?: number
  handle: string
  address: string
  tier: 'Gold Pioneer' | 'Silver Strategist' | 'Bronze Early Tester'
  multiplier: string
  questsDone: number
  points: number
  isYou?: boolean
}

const SEED_LEADERBOARD: LeaderboardEntry[] = [
  {
    handle: '0x71c9…4a82',
    address: '0x71c94f8d2b11e6c90a12b4a82',
    tier: 'Gold Pioneer',
    multiplier: '3.0x Boost',
    questsDone: 6,
    points: 18420,
  },
  {
    handle: '@ink_strategist',
    address: '0x9a421e7f3c89b0d12a7e5c311',
    tier: 'Gold Pioneer',
    multiplier: '3.0x Boost',
    questsDone: 6,
    points: 15890,
  },
  {
    handle: '0x3b8e…91f0',
    address: '0x3b8e2d1a09f1c44b7e2d191f0',
    tier: 'Gold Pioneer',
    multiplier: '2.6x Mixed',
    questsDone: 6,
    points: 13240,
  },
  {
    handle: '@vantus_whale',
    address: '0xd41a9c2208f7b3e19a21f6e04',
    tier: 'Gold Pioneer',
    multiplier: '2.0x Core',
    questsDone: 5,
    points: 11450,
  },
  {
    handle: '0x5f20…7c3b',
    address: '0x5f2088a1c7d3b9e4120ab7c3b',
    tier: 'Silver Strategist',
    multiplier: '3.0x Boost',
    questsDone: 5,
    points: 9610,
  },
  {
    handle: '@kraken_l2_maxi',
    address: '0x82e14a9b6c1d30f8a4b211d9a',
    tier: 'Silver Strategist',
    multiplier: '2.0x Core',
    questsDone: 4,
    points: 7840,
  },
  {
    handle: '0xc19f…0e24',
    address: '0xc19f77b2a4e8d1c09f3a50e24',
    tier: 'Silver Strategist',
    multiplier: '2.0x Core',
    questsDone: 4,
    points: 6120,
  },
  {
    handle: '0x2d74…5b19',
    address: '0x2d74a1c9f0b8e2341c7d95b19',
    tier: 'Bronze Early Tester',
    multiplier: '1.5x Base',
    questsDone: 3,
    points: 3950,
  },
]

export function PointsLeaderboardTab({
  walletAddress,
  userLabel,
  onConnect,
  onOpenQuests,
}: PointsLeaderboardTabProps) {
  const [allStates, setAllStates] = useState<OnchainAllStates | null>(null)
  const [loading, setLoading] = useState(false)
  const [copiedRef, setCopiedRef] = useState(false)

  const refresh = async () => {
    setLoading(true)
    try {
      const next = await fetchAllOnchainStates((walletAddress as Address | null) ?? null)
      setAllStates(next)
    } catch {
      // keep previous state
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [walletAddress])

  const userStats = useMemo(() => {
    const states = allStates ? Object.values(allStates) : []
    const hasConnected = Boolean(walletAddress)
    const hasFaucet = states.some(
      (s) => s.faucetBal > 0 || s.baseBal > 0 || s.coreBal > 0 || s.boostBal > 0 || s.requests.length > 0
    )
    const hasCore = states.some((s) => s.coreBal > 0)
    const hasBoost = states.some((s) => s.boostBal > 0)
    const hasCooldown = states.some((s) => s.requests.length > 0)
    const activeSuites = states.filter((s) => s.baseBal > 0 || s.coreBal > 0 || s.boostBal > 0).length
    const hasMulti = activeSuites >= 2

    const questsDone = [
      hasConnected,
      hasFaucet,
      hasCore,
      hasBoost,
      hasCooldown,
      hasMulti,
    ].filter(Boolean).length

    const questXp =
      (hasConnected ? 100 : 0) +
      (hasFaucet ? 150 : 0) +
      (hasCore ? 250 : 0) +
      (hasBoost ? 300 : 0) +
      (hasCooldown ? 200 : 0) +
      (hasMulti ? 400 : 0)

    // Weighted TVL bonus points from live Ink Sepolia positions
    const usdVal =
      (allStates?.vtUSD.baseBal ?? 0) * 1 +
      (allStates?.vtUSD.coreBal ?? 0) * 2 +
      (allStates?.vtUSD.boostBal ?? 0) * 3
    const ethVal =
      ((allStates?.vtETH.baseBal ?? 0) * 1 +
        (allStates?.vtETH.coreBal ?? 0) * 2 +
        (allStates?.vtETH.boostBal ?? 0) * 3) *
      3200
    const btcVal =
      ((allStates?.vtBTC.baseBal ?? 0) * 1 +
        (allStates?.vtBTC.coreBal ?? 0) * 2 +
        (allStates?.vtBTC.boostBal ?? 0) * 3) *
      95000

    const vaultBonusPts = Math.min(12000, Math.round((usdVal + ethVal + btcVal) / 100))
    const totalPoints = questXp + vaultBonusPts

    const multiplier = hasBoost
      ? '3.0x Boost'
      : hasCore
      ? '2.0x Core'
      : hasFaucet
      ? '1.0x Base'
      : '1.0x'

    const tier: LeaderboardEntry['tier'] =
      questXp >= 1000
        ? 'Gold Pioneer'
        : questXp >= 650
        ? 'Silver Strategist'
        : 'Bronze Early Tester'

    return { questsDone, questXp, vaultBonusPts, totalPoints, multiplier, tier }
  }, [allStates, walletAddress])

  const refCode = walletAddress
    ? `VNT-${walletAddress.slice(2, 8).toUpperCase()}`
    : 'VNT-EARLY'
  const referralUrl = `https://vantusfinance.app/?ref=${refCode}#app/points`

  const copyReferral = () => {
    navigator.clipboard?.writeText(referralUrl)
    setCopiedRef(true)
    setTimeout(() => setCopiedRef(false), 1800)
  }

  const leaderboardRows = useMemo(() => {
    const rows: LeaderboardEntry[] = [...SEED_LEADERBOARD]
    if (walletAddress) {
      const short = `${walletAddress.slice(0, 6)}…${walletAddress.slice(-4)}`
      rows.push({
        handle: userLabel || short,
        address: walletAddress,
        tier: userStats.tier,
        multiplier: userStats.multiplier,
        questsDone: userStats.questsDone,
        points: userStats.totalPoints,
        isYou: true,
      })
    }
    rows.sort((a, b) => b.points - a.points)
    return rows.map((r, i) => ({ ...r, rank: i + 1 }))
  }, [walletAddress, userLabel, userStats])

  const yourRank = leaderboardRows.find((r) => r.isYou)?.rank ?? null

  const shareText = encodeURIComponent(
    `Farming Season 1 Vantus Points on @Vantusfinance Ink Sepolia Testnet! Earn up to 3x points on vtUSD, vtETH & vtBTC vaults.\n\nJoin with my referral (+10% bonus): ${referralUrl}`
  )

  return (
    <div className="min-w-0 space-y-6">
      {/* Header Banner */}
      <div className="min-w-0 rounded-xl border border-[#5b3df5]/25 bg-[#fcfbf9] p-4 sm:p-6 shadow-[0_6px_28px_rgba(91,61,245,0.06)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#5b3df5]/25 bg-[#5b3df5]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5b3df5]">
              <Trophy className="h-3 w-3" />
              Season 1 · Vantus Points &amp; Leaderboard
            </div>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#0d0d0f]">
              Earn Vantus Points on Ink L2
            </h2>
            <p className="mt-1 text-xs text-[#66666c]">
              Complete Ink Sepolia Testnet Quests and hold Core/Boost vault positions to climb the
              Season 1 Leaderboard and lock in Genesis eligibility.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenQuests}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5b3df5] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#492ce0]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Open Testnet Quests
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0d0d0f]/15 bg-[#f4f3ef] px-3 py-2 text-xs font-medium text-[#0d0d0f] hover:border-[#5b3df5]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Sync
            </button>
          </div>
        </div>

        {/* User Points KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#0d0d0f]/8 pt-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3.5">
            <div className="text-[11px] text-[#66666c]">Your Total Points</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#5b3df5]">
              {walletAddress ? userStats.totalPoints.toLocaleString() : '—'}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[#66666c]">
              {walletAddress ? `${userStats.questXp} Quest XP + ${userStats.vaultBonusPts} Vault` : 'Sign in to track'}
            </div>
          </div>

          <div className="rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3.5">
            <div className="text-[11px] text-[#66666c]">Your Rank</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#0d0d0f]">
              {yourRank ? `#${yourRank}` : '—'}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[#007e7a]">
              {walletAddress ? userStats.tier : 'Unranked'}
            </div>
          </div>

          <div className="rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3.5">
            <div className="text-[11px] text-[#66666c]">Active Multiplier</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#007e7a]">
              {walletAddress ? userStats.multiplier : 'Up to 3.0x'}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[#66666c]">
              Base 1x · Core 2x · Boost 3x
            </div>
          </div>

          <div className="rounded-xl border border-[#0d0d0f]/10 bg-[#f4f3ef] p-3.5">
            <div className="text-[11px] text-[#66666c]">Quests Verified</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#0d0d0f]">
              {walletAddress ? `${userStats.questsDone} / 6` : '0 / 6'}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[#66666c]">
              Live Ink Sepolia RPC
            </div>
          </div>
        </div>
      </div>

      {/* Referral & Multiplier Row */}
      <div className="grid min-w-0 gap-5 lg:grid-cols-12">
        {/* Referral Box */}
        <div className="min-w-0 rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0d0d0f]">
              <Users className="h-4 w-4 shrink-0 text-[#5b3df5]" />
              <span>Referral Program (+10% Bonus Points)</span>
            </div>
            <span className="shrink-0 rounded-full bg-[#007e7a]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#007e7a]">
              SEASON 1 ACTIVE
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#66666c]">
            Share your personal Vantus referral link. Both you and your invitees earn a{' '}
            <span className="font-semibold text-[#0d0d0f]">+10% Points boost</span> on verified
            testnet quests and mainnet vault deposits.
          </p>

          <div className="mt-4 flex min-w-0 flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-[#0d0d0f]/15 bg-[#f4f3ef] px-3 py-2 font-mono text-xs text-[#0d0d0f]">
              <span className="min-w-0 truncate">{referralUrl}</span>
              <button
                type="button"
                onClick={copyReferral}
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#0d0d0f] px-2.5 py-1 text-[11px] font-semibold text-[#f4f3ef] hover:bg-[#5b3df5]"
              >
                {copiedRef ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedRef ? 'Copied' : 'Copy'}
              </button>
            </div>
            <a
              href={`https://x.com/intent/tweet?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#0d0d0f]/15 bg-[#fcfbf9] px-4 py-2 text-xs font-semibold text-[#0d0d0f] hover:border-[#5b3df5] hover:text-[#5b3df5]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share on X
            </a>
          </div>
        </div>

        {/* Multiplier Schedule */}
        <div className="min-w-0 rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0d0d0f]">
            <Award className="h-4 w-4 shrink-0 text-[#5b3df5]" />
            Points Multiplier Tiers
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {[
              { label: 'Base Tokens (vtUSD / vtETH / vtBTC)', mult: '1.0x', color: 'text-[#0d0d0f]' },
              { label: 'Core Vaults (svtUSD / svtETH / svtBTC)', mult: '2.0x', color: 'text-[#007e7a]' },
              { label: 'Boost Vaults (vtUSDx / vtETHx / vtBTCx)', mult: '3.0x', color: 'text-[#5b3df5]' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#0d0d0f]/8 bg-[#f4f3ef] px-3 py-2"
              >
                <span className="min-w-0 truncate text-[#5c5c63]">{item.label}</span>
                <span className={`shrink-0 font-mono font-bold ${item.color}`}>{item.mult}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="min-w-0 rounded-xl border border-[#0d0d0f]/12 bg-[#fcfbf9] p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#0d0d0f]">
              Season 1 Points Leaderboard (Ink Sepolia)
            </h3>
            <p className="mt-0.5 text-[11px] text-[#66666c]">
              Indicative testnet standings synced with your live connected wallet score.
            </p>
          </div>
          {!walletAddress && (
            <button
              type="button"
              onClick={onConnect}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0d0d0f] px-3.5 py-2 text-xs font-semibold text-[#f4f3ef] hover:bg-[#5b3df5] sm:w-auto"
            >
              <Wallet className="h-3.5 w-3.5" />
              Sign In to See Your Rank
            </button>
          )}
        </div>

        {/* Mobile Compact Rows */}
        <div className="mt-4 divide-y divide-[#0d0d0f]/8 sm:hidden">
          {leaderboardRows.map((row) => (
            <div
              key={`${row.address}-${row.isYou ? 'you' : 'seed'}-mobile`}
              className={`flex items-center justify-between gap-3 py-3 ${
                row.isYou ? '-mx-2 rounded-lg bg-[#5b3df5]/[0.07] px-2' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="w-7 shrink-0 font-mono text-xs font-bold text-[#0d0d0f]">
                  #{row.rank}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-mono text-xs font-semibold text-[#0d0d0f]">
                      {row.handle}
                    </span>
                    {row.isYou && (
                      <span className="shrink-0 rounded bg-[#5b3df5] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        You
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        row.tier === 'Gold Pioneer'
                          ? 'bg-[#5b3df5]/12 text-[#5b3df5]'
                          : row.tier === 'Silver Strategist'
                          ? 'bg-[#007e7a]/12 text-[#007e7a]'
                          : 'bg-[#0d0d0f]/8 text-[#5c5c63]'
                      }`}
                    >
                      {row.tier}
                    </span>
                    <span className="font-mono text-[10px] text-[#66666c]">
                      {row.multiplier} · {row.questsDone}/6
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-mono text-xs font-bold text-[#5b3df5]">
                  {row.points.toLocaleString()}
                </div>
                <div className="font-mono text-[10px] text-[#66666c]">pts</div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Full Table */}
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#0d0d0f]/10 font-mono text-[10px] uppercase tracking-wider text-[#66666c]">
                <th className="py-2.5 pr-3">Rank</th>
                <th className="py-2.5 px-3">Account</th>
                <th className="py-2.5 px-3">Badge Tier</th>
                <th className="py-2.5 px-3">Multiplier</th>
                <th className="py-2.5 px-3 text-right">Quests</th>
                <th className="py-2.5 pl-3 text-right">Vantus Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0d0d0f]/8">
              {leaderboardRows.map((row) => (
                <tr
                  key={`${row.address}-${row.isYou ? 'you' : 'seed'}`}
                  className={
                    row.isYou
                      ? 'bg-[#5b3df5]/[0.07] font-semibold'
                      : 'hover:bg-[#f4f3ef]/60 transition-colors'
                  }
                >
                  <td className="py-3 pr-3 font-mono font-bold text-[#0d0d0f]">
                    #{row.rank}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#0d0d0f]">
                    <span>{row.handle}</span>
                    {row.isYou && (
                      <span className="ml-2 rounded bg-[#5b3df5] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        You
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        row.tier === 'Gold Pioneer'
                          ? 'bg-[#5b3df5]/12 text-[#5b3df5]'
                          : row.tier === 'Silver Strategist'
                          ? 'bg-[#007e7a]/12 text-[#007e7a]'
                          : 'bg-[#0d0d0f]/8 text-[#5c5c63]'
                      }`}
                    >
                      {row.tier}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[#5c5c63]">{row.multiplier}</td>
                  <td className="py-3 px-3 text-right font-mono text-[#0d0d0f]">
                    {row.questsDone} / 6
                  </td>
                  <td className="py-3 pl-3 text-right font-mono font-bold text-[#5b3df5]">
                    {row.points.toLocaleString()} pts
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
