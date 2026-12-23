import { useState, useCallback, useMemo } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import type { Eip1193Like } from '../lib/inkSepolia'

export const INK_MAINNET = {
  chainId: '0xdef1', // 57073
  chainIdDec: 57073,
  chainName: 'Ink',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc-gel.inkonchain.com'],
  blockExplorerUrls: ['https://explorer.inkonchain.com'],
}

export const INK_SEPOLIA = {
  chainId: '0xba5ed', // 763373
  chainIdDec: 763373,
  chainName: 'Ink Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc-gel-sepolia.inkonchain.com'],
  blockExplorerUrls: ['https://explorer-sepolia.inkonchain.com'],
}

function parsePrivyChainId(raw?: string | number | null): number | null {
  if (raw == null) return null
  if (typeof raw === 'number') return raw
  // Privy formats chainId as "eip155:763373" or hex "0xba5ed"
  if (raw.includes(':')) {
    const parts = raw.split(':')
    const parsed = Number(parts[parts.length - 1])
    return Number.isFinite(parsed) ? parsed : null
  }
  if (raw.startsWith('0x')) {
    const parsed = parseInt(raw, 16)
    return Number.isFinite(parsed) ? parsed : null
  }
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}

export function useInkWallet() {
  const { ready, authenticated, user, login, logout } = usePrivy()
  const { wallets } = useWallets()
  const [error, setError] = useState<string | null>(null)

  const activeWallet = useMemo(() => {
    if (!wallets.length) return null
    return wallets[0]
  }, [wallets])

  const address = authenticated ? (activeWallet?.address ?? user?.wallet?.address ?? null) : null
  const chainId = authenticated ? parsePrivyChainId(activeWallet?.chainId) : null

  const userLabel = useMemo(() => {
    if (!authenticated || !user) return null
    if (user.twitter?.username) return `@${user.twitter.username}`
    if (user.email?.address) return user.email.address
    if (user.google?.email) return user.google.email
    return null
  }, [authenticated, user])

  const connect = useCallback(() => {
    setError(null)
    login()
  }, [login])

  const disconnect = useCallback(async () => {
    setError(null)
    try {
      await logout()
    } catch {
      setError('Failed to sign out.')
    }
  }, [logout])

  const switchToInk = useCallback(
    async (testnet = true) => {
      setError(null)
      const target = testnet ? INK_SEPOLIA : INK_MAINNET
      try {
        if (activeWallet?.switchChain) {
          await activeWallet.switchChain(target.chainIdDec)
          return
        }
        const eth = window.ethereum
        if (!eth) return
        try {
          await eth.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: target.chainId }],
          })
        } catch (err: unknown) {
          const code = (err as { code?: number })?.code
          if (code === 4902) {
            await eth.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: target.chainId,
                  chainName: target.chainName,
                  nativeCurrency: target.nativeCurrency,
                  rpcUrls: target.rpcUrls,
                  blockExplorerUrls: target.blockExplorerUrls,
                },
              ],
            })
          }
        }
      } catch {
        setError(`Could not switch network to ${target.chainName}.`)
      }
    },
    [activeWallet]
  )

  const getEthereumProvider = useCallback(async (): Promise<Eip1193Like | null> => {
    if (activeWallet?.getEthereumProvider) {
      return (await activeWallet.getEthereumProvider()) as Eip1193Like
    }
    return window.ethereum ?? null
  }, [activeWallet])

  const isInk = chainId === INK_MAINNET.chainIdDec || chainId === INK_SEPOLIA.chainIdDec

  return {
    ready,
    authenticated,
    userLabel,
    address,
    chainId,
    isInk,
    connecting: !ready,
    error,
    connect,
    disconnect,
    switchToInk,
    getEthereumProvider,
  }
}
