import { createAppKit } from '@reown/appkit/react'
import { WagmiProvider } from 'wagmi'
import { baseSepolia } from '@reown/appkit/networks'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { reownProjectId } from '../../../lib/reown-config'
import { useAppKit, useAppKitAccount } from '@reown/appkit/react'
import ReownTransactionForm from './ReownTransactionForm'

// Setup queryClient
const queryClient = new QueryClient()

// Create a metadata object
const metadata = {
  name: 'WXT Wallet Integration',
  description: 'Test Reown AppKit integration',
  url: 'https://example.com',
  icons: ['https://avatars.githubusercontent.com/u/179229932']
}

// Set the networks
const networks = [baseSepolia]

// Create Wagmi Adapter
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId: reownProjectId,
})

// Create modal with social login features
createAppKit({
  adapters: [wagmiAdapter],
  networks: [baseSepolia],
  projectId: reownProjectId,
  metadata,
  features: {
    email: true,
    socials: ['google', 'x', 'github', 'discord', 'apple', 'facebook'],
    emailShowWallets: true,
    analytics: true
  },
  allWallets: 'SHOW'
})

function ReownTab() {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <ReownContent />
      </QueryClientProvider>
    </WagmiProvider>
  )
}

function ReownContent() {
  const { open } = useAppKit()
  const { address, isConnected } = useAppKitAccount()

  return (
    <>
      <section className="wallet-section">
        <h2>1. Connect with Reown AppKit</h2>
        <p>Sign in with email or social accounts to create an embedded wallet</p>
        
        <div style={{ marginTop: '16px' }}>
          <button
            onClick={() => open()}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: '#3396FF',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            {isConnected ? 'Open AppKit' : 'Connect Wallet'}
          </button>
        </div>

        {isConnected && address && (
          <div className="account-info" style={{ marginTop: '16px' }}>
            <p><strong>Wallet Address:</strong></p>
            <code>{address}</code>
            <div style={{ marginTop: '12px' }}>
              <button
                onClick={() => open({ view: 'Account' })}
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Disconnect
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="transaction-section">
        <h2>2. Sign Transaction</h2>
        <p>Once connected, you can test transaction signing below</p>
        {isConnected ? (
          <ReownTransactionForm />
        ) : (
          <div className="transaction-form-disabled">
            <p>Please connect your wallet first to send transactions</p>
          </div>
        )}
      </section>
    </>
  )
}

export default ReownTab
