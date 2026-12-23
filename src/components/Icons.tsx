export function VantusLogo({ className = 'h-5' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="vantusInkBg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7a26ff" />
            <stop offset="55%" stopColor="#6314f5" />
            <stop offset="100%" stopColor="#4404c9" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="7" fill="url(#vantusInkBg)" />
        <path d="M6.4 21.8L16 27V24.1L9 20.3L6.4 21.8Z" fill="#ffffff" />
        <path d="M25.6 21.8L16 27V24.1L23 20.3L25.6 21.8Z" fill="#d4beff" />
        <path d="M5.2 16.9L16 22.9V19.8L8.1 15.4L5.2 16.9Z" fill="#ffffff" />
        <path d="M26.8 16.9L16 22.9V19.8L23.9 15.4L26.8 16.9Z" fill="#e1d2ff" />
        <path d="M16 5.2L26.8 11.2L16 17.2L5.2 11.2L16 5.2Z" fill="#ffffff" />
        <path d="M16 9.4L19.4 11.2L16 13L12.6 11.2L16 9.4Z" fill="#6314f5" />
      </svg>
      <span className="text-[1.125rem] font-semibold tracking-[-0.03em] leading-none">
        Vantus
      </span>
    </span>
  )
}

const TOKEN_LOGO_SRC: Record<'vtUSD' | 'vtETH' | 'vtBTC', string> = {
  vtUSD: '/logos/usdc.png',
  vtETH: '/logos/eth.png',
  vtBTC: '/logos/btc.png',
}

const UNDERLYING_LOGO_SRC: Record<'USDC' | 'ETH' | 'kBTC', string> = {
  USDC: '/logos/usdc.png',
  ETH: '/logos/eth.png',
  kBTC: '/logos/btc.png',
}

export function TokenIcon({ id, size = 36 }: { id: 'vtUSD' | 'vtETH' | 'vtBTC'; size?: number }) {
  return (
    <img
      src={TOKEN_LOGO_SRC[id]}
      alt={id}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover ring-1 ring-[#0d0d0f]/10"
      loading="eager"
    />
  )
}

export function UnderlyingIcon({
  symbol,
  size = 22,
}: {
  symbol: 'USDC' | 'ETH' | 'kBTC'
  size?: number
}) {
  return (
    <img
      src={UNDERLYING_LOGO_SRC[symbol]}
      alt={symbol}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover ring-1 ring-[#0d0d0f]/10"
      loading="eager"
    />
  )
}

export function TrancheTokenIcon({
  productId,
  kind,
  size = 24,
}: {
  productId: 'vtUSD' | 'vtETH' | 'vtBTC'
  kind: 'base' | 'senior' | 'junior'
  size?: number
}) {
  const badgeColor = kind === 'senior' ? '#007e7a' : kind === 'junior' ? '#5b3df5' : null
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <TokenIcon id={productId} size={size} />
      {badgeColor && (
        <span
          className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full border-[1.5px] border-[#fcfbf9] text-[8px] font-bold leading-none text-white"
          style={{
            width: Math.max(10, Math.round(size * 0.46)),
            height: Math.max(10, Math.round(size * 0.46)),
            backgroundColor: badgeColor,
          }}
        >
          {kind === 'senior' ? 'C' : 'x'}
        </span>
      )}
    </span>
  )
}

export function InkBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium tracking-[-0.01em] ${
        dark
          ? 'bg-[#5b3df5]/20 text-[#b7a6ff] border border-[#7c5cff]/30'
          : 'bg-[#5b3df5]/10 text-[#4528d6] border border-[#5b3df5]/20'
      }`}
    >
      <img
        src="/logos/chain-ink.webp"
        alt="Ink"
        width={14}
        height={14}
        className="h-3.5 w-3.5 rounded-full object-cover"
      />
      Ink Mainnet
    </span>
  )
}

export function XLogoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export function GitHubLogoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  )
}

export interface ChainOption {
  id: string
  name: string
  tag: string
  logo: string
  eta: string
  fee: string
}

export const SUPPORTED_CHAINS: ChainOption[] = [
  { id: 'Ink', name: 'Ink', tag: 'Native L2', logo: '/logos/chain-ink.webp', eta: '~20s', fee: '$0.02' },
  { id: 'Ethereum', name: 'Ethereum', tag: 'Mainnet L1', logo: '/logos/chain-ethereum.webp', eta: '~60s', fee: '$1.40' },
  { id: 'Base', name: 'Base', tag: 'Superchain', logo: '/logos/chain-base.webp', eta: '~25s', fee: '$0.03' },
  { id: 'Arbitrum', name: 'Arbitrum', tag: 'L2 Rollup', logo: '/logos/chain-arbitrum.webp', eta: '~30s', fee: '$0.05' },
  { id: 'Optimism', name: 'Optimism', tag: 'Superchain', logo: '/logos/chain-optimism.webp', eta: '~25s', fee: '$0.03' },
  { id: 'Polygon', name: 'Polygon', tag: 'PoS / AggLayer', logo: '/logos/chain-polygon.webp', eta: '~35s', fee: '$0.04' },
  { id: 'BNB Chain', name: 'BNB Chain', tag: 'EVM L1', logo: '/logos/chain-bnb.webp', eta: '~30s', fee: '$0.08' },
  { id: 'Avalanche', name: 'Avalanche', tag: 'C-Chain', logo: '/logos/chain-avalanche.webp', eta: '~30s', fee: '$0.09' },
  { id: 'Solana', name: 'Solana', tag: 'SVM · OFT', logo: '/logos/chain-solana.webp', eta: '~20s', fee: '$0.02' },
  { id: 'Scroll', name: 'Scroll', tag: 'zkEVM L2', logo: '/logos/chain-scroll.webp', eta: '~40s', fee: '$0.06' },
  { id: 'Linea', name: 'Linea', tag: 'zkEVM L2', logo: '/logos/chain-linea.webp', eta: '~40s', fee: '$0.06' },
  { id: 'Blast', name: 'Blast', tag: 'Yield L2', logo: '/logos/chain-blast.webp', eta: '~30s', fee: '$0.04' },
  { id: 'Mantle', name: 'Mantle', tag: 'Modular L2', logo: '/logos/chain-mantle.webp', eta: '~35s', fee: '$0.03' },
  { id: 'Berachain', name: 'Berachain', tag: 'PoL L1', logo: '/logos/chain-berachain.webp', eta: '~30s', fee: '$0.05' },
  { id: 'Sonic', name: 'Sonic', tag: 'High-TPS L1', logo: '/logos/chain-sonic.webp', eta: '~15s', fee: '$0.01' },
  { id: 'Unichain', name: 'Unichain', tag: 'Superchain', logo: '/logos/chain-unichain.webp', eta: '~20s', fee: '$0.02' },
]

export function ChainIcon({ chain, size = 22 }: { chain: string; size?: number }) {
  const meta = SUPPORTED_CHAINS.find((c) => c.id === chain) ?? SUPPORTED_CHAINS[0]
  return (
    <img
      src={meta.logo}
      alt={meta.name}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover ring-1 ring-[#0d0d0f]/10"
      loading="eager"
    />
  )
}
