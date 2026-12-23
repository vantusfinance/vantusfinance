import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PrivyProvider } from '@privy-io/react-auth'
import { inkMainnetChain, inkSepoliaChain } from './lib/inkSepolia'
import './index.css'
import App from './App.tsx'

const PRIVY_APP_ID = import.meta.env.VITE_PRIVY_APP_ID || 'cmxzuot0l00940hjvky2vlfwr'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        appearance: {
          theme: 'light',
          accentColor: '#5b3df5',
          logo: 'https://vantusfinance.app/favicon-192x192.png',
          landingHeader: 'Sign in to Vantus',
          loginMessage: 'Access Ink Sepolia vaults with Email, X, Google, or your EVM wallet.',
        },
        loginMethods: ['email', 'google', 'twitter', 'wallet'],
        defaultChain: inkSepoliaChain,
        supportedChains: [inkSepoliaChain, inkMainnetChain],
        embeddedWallets: {
          ethereum: {
            createOnLogin: 'users-without-wallets',
          },
        },
      }}
    >
      <App />
    </PrivyProvider>
  </StrictMode>
)
