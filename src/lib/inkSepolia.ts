import {
  createPublicClient,
  createWalletClient,
  custom,
  defineChain,
  http,
  parseUnits,
  formatUnits,
  type Address,
  type Hash,
} from 'viem'

export const inkMainnetChain = defineChain({
  id: 57073,
  name: 'Ink',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc-gel.inkonchain.com'] },
  },
  blockExplorers: {
    default: {
      name: 'Ink Explorer',
      url: 'https://explorer.inkonchain.com',
    },
  },
})

export const inkSepoliaChain = defineChain({
  id: 763373,
  name: 'Ink Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc-gel-sepolia.inkonchain.com'] },
  },
  blockExplorers: {
    default: {
      name: 'Ink Sepolia Explorer',
      url: 'https://explorer-sepolia.inkonchain.com',
    },
  },
  testnet: true,
})

export type TestnetAssetId = 'vtUSD' | 'vtETH' | 'vtBTC'

export interface TestnetSuiteConfig {
  id: TestnetAssetId
  productId: 'vtUSD' | 'vtETH' | 'vtBTC'
  underlyingSymbol: 'USDC' | 'ETH' | 'kBTC'
  faucetSymbol: string
  faucetLabel: string
  defaultDeposit: string
  decimals: number
  baseSymbol: string
  coreSymbol: string
  boostSymbol: string
  contracts: {
    faucetToken: Address
    baseToken: Address
    coreVault: Address
    boostVault: Address
    manager: Address
  }
}

export const TESTNET_SUITES: Record<TestnetAssetId, TestnetSuiteConfig> = {
  vtUSD: {
    id: 'vtUSD',
    productId: 'vtUSD',
    underlyingSymbol: 'USDC',
    faucetSymbol: 'tUSDC',
    faucetLabel: '10,000 tUSDC',
    defaultDeposit: '1000',
    decimals: 6,
    baseSymbol: 'vtUSD',
    coreSymbol: 'svtUSD',
    boostSymbol: 'vtUSDx',
    contracts: {
      faucetToken: '0x817129a74A9311123479c2E1b0d245572F342D87',
      baseToken: '0xc2523B556A32058620B21e03cBf08cCEa5b8a930',
      coreVault: '0x2aeBF8bb90081BBa8A7b7111217135cC1dfc0198',
      boostVault: '0xBb02009B22A338310eF451cEea4B484E91690d17',
      manager: '0xA329469b1B3171418950BA3194D84E3Ed38EbeF8',
    },
  },
  vtETH: {
    id: 'vtETH',
    productId: 'vtETH',
    underlyingSymbol: 'ETH',
    faucetSymbol: 'tWETH',
    faucetLabel: '5 tWETH',
    defaultDeposit: '1',
    decimals: 18,
    baseSymbol: 'vtETH',
    coreSymbol: 'svtETH',
    boostSymbol: 'vtETHx',
    contracts: {
      faucetToken: '0x4F452476565e76d0C20936d07a64efEcCaa22732',
      baseToken: '0x37Def6b96234D4F513B892C7d1c1347036abB62f',
      coreVault: '0x7226fc53B4d19E3353c27D462ae2a26a9672AcaE',
      boostVault: '0xAf612e9d21ED80e98686Ec34BfE504d712D8b7aE',
      manager: '0x3BEB2f120A821A9270eeED80b0BdFB31720CC092',
    },
  },
  vtBTC: {
    id: 'vtBTC',
    productId: 'vtBTC',
    underlyingSymbol: 'kBTC',
    faucetSymbol: 'tkBTC',
    faucetLabel: '0.25 tkBTC',
    defaultDeposit: '0.05',
    decimals: 8,
    baseSymbol: 'vtBTC',
    coreSymbol: 'svtBTC',
    boostSymbol: 'vtBTCx',
    contracts: {
      faucetToken: '0x23D2B4ee97d696b7efCA23B6cdb4581378D57ebD',
      baseToken: '0x4a5A6e802b60ce71fed565Db8F86204e8DCE87d1',
      coreVault: '0xFad1c50c5568b687F4048d45DD943f8c4666bCdB',
      boostVault: '0xE6e3fe62C71C5c553255fEa83d77C0a17E102d3a',
      manager: '0x8d6cE5366ea363834A4a975a43D61Ada7Dc3Be69',
    },
  },
}

export const EXPLORER_URL = 'https://explorer-sepolia.inkonchain.com'

export const MOCK_FAUCET_ABI = [
  {
    name: 'faucet',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const

export const BASE_TOKEN_ABI = [
  {
    name: 'mint',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'receiver', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'requestRedeem',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'amount', type: 'uint256' }],
    outputs: [{ name: 'requestId', type: 'uint256' }],
  },
  {
    name: 'claimRedeem',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'requestId', type: 'uint256' }],
    outputs: [],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'totalSupply',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'cooldownDuration',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'nextRequestId',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'redeemRequests',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'uint256' }],
    outputs: [
      { name: 'owner', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'unlockTime', type: 'uint256' },
      { name: 'claimed', type: 'bool' },
    ],
  },
] as const

export const VAULT_ABI = [
  {
    name: 'deposit',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'assets', type: 'uint256' },
      { name: 'receiver', type: 'address' },
    ],
    outputs: [{ name: 'shares', type: 'uint256' }],
  },
  {
    name: 'redeem',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'shares', type: 'uint256' },
      { name: 'receiver', type: 'address' },
      { name: 'owner', type: 'address' },
    ],
    outputs: [{ name: 'assets', type: 'uint256' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'totalAssets',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const

export const publicClient = createPublicClient({
  chain: inkSepoliaChain,
  transport: http('https://rpc-gel-sepolia.inkonchain.com'),
})

export type Eip1193Like = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

export function getWalletClient(provider?: Eip1193Like | null) {
  const eth = provider ?? (typeof window !== 'undefined' ? window.ethereum : undefined)
  if (!eth) {
    throw new Error('No EVM wallet detected. Sign in with Privy or connect a wallet.')
  }
  return createWalletClient({
    chain: inkSepoliaChain,
    transport: custom(eth),
  })
}

export interface OnchainRedeemRequest {
  id: number
  amount: number
  unlockTime: number
  claimed: boolean
}

export interface OnchainAssetState {
  faucetBal: number
  baseBal: number
  coreBal: number
  boostBal: number
  totalBaseSupply: number
  coreTotalAssets: number
  boostTotalAssets: number
  cooldownSeconds: number
  requests: OnchainRedeemRequest[]
}

export type OnchainAllStates = Record<TestnetAssetId, OnchainAssetState>

export async function fetchAssetOnchainState(
  assetId: TestnetAssetId,
  userAddress: Address | null
): Promise<OnchainAssetState> {
  const suite = TESTNET_SUITES[assetId]
  const c = suite.contracts
  const d = suite.decimals

  const [totalBaseSupplyRaw, coreTotalAssetsRaw, boostTotalAssetsRaw, cooldownRaw, nextReqRaw] =
    await Promise.all([
      publicClient.readContract({
        address: c.baseToken,
        abi: BASE_TOKEN_ABI,
        functionName: 'totalSupply',
      }),
      publicClient.readContract({
        address: c.coreVault,
        abi: VAULT_ABI,
        functionName: 'totalAssets',
      }),
      publicClient.readContract({
        address: c.boostVault,
        abi: VAULT_ABI,
        functionName: 'totalAssets',
      }),
      publicClient.readContract({
        address: c.baseToken,
        abi: BASE_TOKEN_ABI,
        functionName: 'cooldownDuration',
      }),
      publicClient.readContract({
        address: c.baseToken,
        abi: BASE_TOKEN_ABI,
        functionName: 'nextRequestId',
      }),
    ])

  let faucetBal = 0
  let baseBal = 0
  let coreBal = 0
  let boostBal = 0
  const requests: OnchainRedeemRequest[] = []

  if (userAddress) {
    const [fRaw, bRaw, cRaw, boRaw] = await Promise.all([
      publicClient.readContract({
        address: c.faucetToken,
        abi: MOCK_FAUCET_ABI,
        functionName: 'balanceOf',
        args: [userAddress],
      }),
      publicClient.readContract({
        address: c.baseToken,
        abi: BASE_TOKEN_ABI,
        functionName: 'balanceOf',
        args: [userAddress],
      }),
      publicClient.readContract({
        address: c.coreVault,
        abi: VAULT_ABI,
        functionName: 'balanceOf',
        args: [userAddress],
      }),
      publicClient.readContract({
        address: c.boostVault,
        abi: VAULT_ABI,
        functionName: 'balanceOf',
        args: [userAddress],
      }),
    ])

    faucetBal = Number(formatUnits(fRaw, d))
    baseBal = Number(formatUnits(bRaw, d))
    coreBal = Number(formatUnits(cRaw, d))
    boostBal = Number(formatUnits(boRaw, d))

    const totalReqs = Number(nextReqRaw)
    const startIdx = Math.max(0, totalReqs - 20)
    if (totalReqs > 0) {
      const reqPromises = []
      for (let i = startIdx; i < totalReqs; i++) {
        reqPromises.push(
          publicClient
            .readContract({
              address: c.baseToken,
              abi: BASE_TOKEN_ABI,
              functionName: 'redeemRequests',
              args: [BigInt(i)],
            })
            .then((res) => ({ id: i, res }))
        )
      }
      const rows = await Promise.all(reqPromises)
      for (const { id, res } of rows) {
        const [owner, amount, unlockTime, claimed] = res
        if (owner.toLowerCase() === userAddress.toLowerCase()) {
          requests.push({
            id,
            amount: Number(formatUnits(amount, d)),
            unlockTime: Number(unlockTime),
            claimed,
          })
        }
      }
      requests.reverse()
    }
  }

  return {
    faucetBal,
    baseBal,
    coreBal,
    boostBal,
    totalBaseSupply: Number(formatUnits(totalBaseSupplyRaw, d)),
    coreTotalAssets: Number(formatUnits(coreTotalAssetsRaw, d)),
    boostTotalAssets: Number(formatUnits(boostTotalAssetsRaw, d)),
    cooldownSeconds: Number(cooldownRaw),
    requests,
  }
}

export async function fetchAllOnchainStates(
  userAddress: Address | null
): Promise<OnchainAllStates> {
  const [vtUSD, vtETH, vtBTC] = await Promise.all([
    fetchAssetOnchainState('vtUSD', userAddress),
    fetchAssetOnchainState('vtETH', userAddress),
    fetchAssetOnchainState('vtBTC', userAddress),
  ])
  return { vtUSD, vtETH, vtBTC }
}

export async function claimTestnetFaucet(
  assetId: TestnetAssetId,
  account: Address,
  provider?: Eip1193Like | null
): Promise<Hash> {
  const suite = TESTNET_SUITES[assetId]
  const wallet = getWalletClient(provider)
  const hash = await wallet.writeContract({
    account,
    address: suite.contracts.faucetToken,
    abi: MOCK_FAUCET_ABI,
    functionName: 'faucet',
  })
  await publicClient.waitForTransactionReceipt({ hash })
  return hash
}

export async function depositOnchain(
  assetId: TestnetAssetId,
  account: Address,
  amountStr: string,
  target: 'base' | 'core' | 'boost',
  onStep?: (step: string) => void,
  provider?: Eip1193Like | null
): Promise<Hash> {
  const suite = TESTNET_SUITES[assetId]
  const c = suite.contracts
  const wallet = getWalletClient(provider)
  const amount = parseUnits(amountStr, suite.decimals)

  const allowance = await publicClient.readContract({
    address: c.faucetToken,
    abi: MOCK_FAUCET_ABI,
    functionName: 'allowance',
    args: [account, c.baseToken],
  })
  if (allowance < amount) {
    onStep?.(`Approving ${suite.faucetSymbol} for ${suite.baseSymbol}…`)
    const approveTx = await wallet.writeContract({
      account,
      address: c.faucetToken,
      abi: MOCK_FAUCET_ABI,
      functionName: 'approve',
      args: [c.baseToken, amount],
    })
    await publicClient.waitForTransactionReceipt({ hash: approveTx })
  }

  onStep?.(`Minting ${suite.baseSymbol} 1:1 on Ink Sepolia…`)
  const mintTx = await wallet.writeContract({
    account,
    address: c.baseToken,
    abi: BASE_TOKEN_ABI,
    functionName: 'mint',
    args: [amount, account],
  })
  await publicClient.waitForTransactionReceipt({ hash: mintTx })

  if (target === 'base') {
    return mintTx
  }

  const vaultAddr = target === 'core' ? c.coreVault : c.boostVault
  const vaultName = target === 'core' ? `${suite.coreSymbol} (Core)` : `${suite.boostSymbol} (Boost)`

  const vtAllowance = await publicClient.readContract({
    address: c.baseToken,
    abi: BASE_TOKEN_ABI,
    functionName: 'allowance',
    args: [account, vaultAddr],
  })
  if (vtAllowance < amount) {
    onStep?.(`Approving ${suite.baseSymbol} for ${vaultName}…`)
    const appTx = await wallet.writeContract({
      account,
      address: c.baseToken,
      abi: BASE_TOKEN_ABI,
      functionName: 'approve',
      args: [vaultAddr, amount],
    })
    await publicClient.waitForTransactionReceipt({ hash: appTx })
  }

  onStep?.(`Depositing into ${vaultName}…`)
  const depTx = await wallet.writeContract({
    account,
    address: vaultAddr,
    abi: VAULT_ABI,
    functionName: 'deposit',
    args: [amount, account],
  })
  await publicClient.waitForTransactionReceipt({ hash: depTx })
  return depTx
}

export async function withdrawOnchain(
  assetId: TestnetAssetId,
  account: Address,
  amountStr: string,
  source: 'base' | 'core' | 'boost',
  onStep?: (step: string) => void,
  provider?: Eip1193Like | null
): Promise<Hash> {
  const suite = TESTNET_SUITES[assetId]
  const c = suite.contracts
  const wallet = getWalletClient(provider)
  const amount = parseUnits(amountStr, suite.decimals)

  if (source !== 'base') {
    const vaultAddr = source === 'core' ? c.coreVault : c.boostVault
    const vaultName = source === 'core' ? `${suite.coreSymbol} (Core)` : `${suite.boostSymbol} (Boost)`
    onStep?.(`Redeeming ${vaultName} → ${suite.baseSymbol}…`)
    const redTx = await wallet.writeContract({
      account,
      address: vaultAddr,
      abi: VAULT_ABI,
      functionName: 'redeem',
      args: [amount, account, account],
    })
    await publicClient.waitForTransactionReceipt({ hash: redTx })
  }

  onStep?.(`Submitting ${suite.baseSymbol} cooldown redemption (60s)…`)
  const reqTx = await wallet.writeContract({
    account,
    address: c.baseToken,
    abi: BASE_TOKEN_ABI,
    functionName: 'requestRedeem',
    args: [amount],
  })
  await publicClient.waitForTransactionReceipt({ hash: reqTx })
  return reqTx
}

export async function claimRedeemOnchain(
  assetId: TestnetAssetId,
  account: Address,
  requestId: number,
  provider?: Eip1193Like | null
): Promise<Hash> {
  const suite = TESTNET_SUITES[assetId]
  const wallet = getWalletClient(provider)
  const hash = await wallet.writeContract({
    account,
    address: suite.contracts.baseToken,
    abi: BASE_TOKEN_ABI,
    functionName: 'claimRedeem',
    args: [BigInt(requestId)],
  })
  await publicClient.waitForTransactionReceipt({ hash })
  return hash
}
