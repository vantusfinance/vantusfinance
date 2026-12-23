import { useState, useRef, useEffect } from 'react'
import {
  ChevronDown,
  Copy,
  Check,
  ExternalLink,
  Wallet,
  Trophy,
  Sparkles,
  PieChart,
  LogOut,
  Share2,
  Droplets,
  RefreshCw,
} from 'lucide-react'
import { INK_SEPOLIA } from '../hooks/useInkWallet'

interface ProfileMenuProps {
  address: string | null
  userLabel: string | null
  chainId: number | null
  onSwitchToInk: () => void
  onDisconnect: () => void
  onOpenPortfolio: () => void
  onOpenQuests: () => void
  onOpenPoints: () => void
  onOpenFaucet: () => void
}

function makeReferralCode(address: string | null): string {
  if (!address) return 'VNT-EARLY'
  return `VNT-${address.slice(2, 8).toUpperCase()}`
}

export function ProfileMenu({
  address,
  userLabel,
  chainId,
  onSwitchToInk,
  onDisconnect,
  onOpenPortfolio,
  onOpenQuests,
  onOpenPoints,
  onOpenFaucet,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false)
  const [copiedAddr, setCopiedAddr] = useState(false)
  const [copiedRef, setCopiedRef] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const shortAddr = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : null
  const displayName = userLabel || shortAddr || 'Vantus Account'
  const avatarLetter = (userLabel?.replace(/^@/, '')?.[0] || address?.[2] || 'V').toUpperCase()
  const isInkSepolia = chainId === INK_SEPOLIA.chainIdDec
  const refCode = makeReferralCode(address)
  const referralUrl = `https://vantusfinance.app/#app/points?ref=${refCode}`

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  const copyAddress = () => {
    if (!address) return
    navigator.clipboard?.writeText(address)
    setCopiedAddr(true)
    setTimeout(() => setCopiedAddr(false), 1600)
  }

  const copyReferral = () => {
    navigator.clipboard?.writeText(referralUrl)
    setCopiedRef(true)
    setTimeout(() => setCopiedRef(false), 1600)
  }

  const runAction = (fn: () => void) => {
    setOpen(false)
    fn()
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-2 rounded-lg border bg-[#fcfbf9] pl-2 pr-2.5 text-xs font-medium text-[#0d0d0f] transition-all ${
          open
            ? 'border-[#5b3df5] ring-2 ring-[#5b3df5]/15'
            : 'border-[#0d0d0f]/16 hover:border-[#5b3df5]/60'
        }`}
      >
        <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#7a26ff] to-[#4404c9] text-[10px] font-bold text-white">
          {avatarLetter}
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-[#fcfbf9] bg-[#007e7a]" />
        </span>
        <span className="max-w-[120px] sm:max-w-[140px] truncate font-mono">{displayName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#66666c] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#5b3df5]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-[300px] sm:w-[320px] origin-top-right rounded-2xl border border-[#0d0d0f]/14 bg-[#fcfbf9] p-3 shadow-[0_18px_48px_rgba(13,13,15,0.16)] z-50"
        >
          {/* Account Header */}
          <div className="rounded-xl border border-[#0d0d0f]/8 bg-[#f4f3ef] p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7a26ff] via-[#5b3df5] to-[#4404c9] text-sm font-bold text-white shadow-xs">
                {avatarLetter}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold text-[#0d0d0f]">
                    {displayName}
                  </span>
                </div>
                {shortAddr && (
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-[#66666c]">{shortAddr}</span>
                    <button
                      type="button"
                      onClick={copyAddress}
                      className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] font-medium text-[#5c5c63] hover:bg-[#0d0d0f]/6 hover:text-[#0d0d0f]"
                      title="Copy wallet address"
                    >
                      {copiedAddr ? (
                        <Check className="h-3 w-3 text-[#007e7a]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                    <a
                      href={`https://explorer-sepolia.inkonchain.com/address/${address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded p-0.5 text-[#5c5c63] hover:bg-[#0d0d0f]/6 hover:text-[#5b3df5]"
                      title="View on Ink Sepolia Explorer"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Network status */}
            <div className="mt-2.5 flex items-center justify-between border-t border-[#0d0d0f]/8 pt-2.5 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#3b3b42]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isInkSepolia ? 'bg-[#007e7a]' : 'bg-amber-500'
                  }`}
                />
                {isInkSepolia ? 'Ink Sepolia Connected' : 'Other Network'}
              </span>
              {!isInkSepolia ? (
                <button
                  type="button"
                  onClick={() => runAction(onSwitchToInk)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#5b3df5] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#492ce0]"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  Switch to Ink
                </button>
              ) : (
                <span className="rounded-md bg-[#007e7a]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#007e7a]">
                  Testnet Ready
                </span>
              )}
            </div>
          </div>

          {/* Referral Quick Strip */}
          <div className="mt-2 flex items-center justify-between rounded-xl border border-[#5b3df5]/18 bg-[#5b3df5]/[0.04] px-3 py-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5b3df5]">
                Referral Code (+10% Pts)
              </div>
              <div className="font-mono text-xs font-semibold text-[#0d0d0f]">{refCode}</div>
            </div>
            <button
              type="button"
              onClick={copyReferral}
              className="inline-flex items-center gap-1 rounded-lg border border-[#5b3df5]/25 bg-[#fcfbf9] px-2.5 py-1 text-[11px] font-semibold text-[#5b3df5] hover:bg-[#5b3df5] hover:text-white transition-colors"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3 w-3" />
                  Copy Link
                </>
              )}
            </button>
          </div>

          {/* Navigation Items */}
          <div className="mt-2 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenPortfolio)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#2d2d33] hover:bg-[#ecebe6]/80 hover:text-[#0d0d0f] transition-colors"
            >
              <PieChart className="h-4 w-4 text-[#5b3df5]" />
              <span>My Portfolio & Balances</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenQuests)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#2d2d33] hover:bg-[#ecebe6]/80 hover:text-[#0d0d0f] transition-colors"
            >
              <Sparkles className="h-4 w-4 text-[#5b3df5]" />
              <span>Testnet Quests & Early Badge</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenPoints)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#2d2d33] hover:bg-[#ecebe6]/80 hover:text-[#0d0d0f] transition-colors"
            >
              <Trophy className="h-4 w-4 text-[#007e7a]" />
              <span>Season 1 Points & Leaderboard</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenFaucet)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#2d2d33] hover:bg-[#ecebe6]/80 hover:text-[#0d0d0f] transition-colors"
            >
              <Droplets className="h-4 w-4 text-[#007e7a]" />
              <span>Ink Sepolia Faucet</span>
            </button>
          </div>

          {/* Footer Sign Out */}
          <div className="mt-2 border-t border-[#0d0d0f]/10 pt-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onDisconnect)}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#b42318] hover:bg-[#b42318]/[0.07] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Sign Out
              </span>
              <Wallet className="h-3.5 w-3.5 opacity-50" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
