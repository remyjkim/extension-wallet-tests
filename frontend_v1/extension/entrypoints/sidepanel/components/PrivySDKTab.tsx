import { PrivyProvider, usePrivy, useWallets } from '@privy-io/react-auth'
import { WagmiProvider } from '@privy-io/wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { privyAppId, privyWagmiConfig } from '../../../lib/privy-config'
import PrivyTransactionForm from './PrivyTransactionForm'
import { useEffect, useState } from 'react'
import { browser } from 'wxt/browser'

const queryClient = new QueryClient()

function PrivySDKTab() {
  return (
    <PrivyProvider
      appId={privyAppId}
      config={{
        appearance: {
          theme: 'light',
          accentColor: '#676FFF',
        },
        embeddedWallets: {
          ethereum: {
            createOnLogin: 'users-without-wallets',
          },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={privyWagmiConfig}>
          <PrivySDKContent />
        </WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  )
}

function PrivySDKContent() {
  const { ready, authenticated, user, logout } = usePrivy()
  const { wallets } = useWallets()
  const [authStatus, setAuthStatus] = useState<'checking' | 'ready'>('checking')

  // Listen for auth completion from auth window
  useEffect(() => {
    const handleMessage = (message: any) => {
      if (message.type === 'PRIVY_AUTH_COMPLETE') {
        console.log('Privy auth completed')
        setAuthStatus('ready')
      } else if (message.type === 'PRIVY_AUTH_ERROR') {
        console.error('Privy auth error:', message.error)
        setAuthStatus('ready')
      }
    }

    browser.runtime.onMessage.addListener(handleMessage)
    return () => browser.runtime.onMessage.removeListener(handleMessage)
  }, [])

  // Update auth status when ready
  useEffect(() => {
    if (ready) {
      setAuthStatus('ready')
    }
  }, [ready])

  const openAuthWindow = () => {
    // Open auth window for OAuth flows - use chrome extension URL
    const authUrl = `chrome-extension://${browser.runtime.id}/auth.html`
    browser.windows.create({
      url: authUrl,
      type: 'popup',
      width: 400,
      height: 600,
    })
  }

  if (authStatus === 'checking') {
    return (
      <div className="transaction-form-disabled">
        <p>Loading Privy SDK...</p>
      </div>
    )
  }

  return (
    <>
      <section className="wallet-section">
        <h2>1. Privy SDK Authentication</h2>
        <p>Authenticate with Privy using the SDK (supports OAuth flows)</p>
        
        {!authenticated ? (
          <button onClick={openAuthWindow} className="submit-button">
            Login with Privy SDK
          </button>
        ) : (
          <div>
            <div className="account-info">
              <p><strong>User ID:</strong></p>
              <code>{user?.id}</code>
              {wallets.length > 0 && (
                <>
                  <p><strong>Wallet Address:</strong></p>
                  <code>{wallets[0].address}</code>
                </>
              )}
            </div>
            <button onClick={logout} className="signout-button" style={{ marginTop: '16px' }}>
              Logout
            </button>
          </div>
        )}
      </section>

      <section className="transaction-section">
        <h2>2. Sign Transaction</h2>
        <p>Once authenticated, you can test transaction signing below</p>
        {authenticated && wallets.length > 0 ? (
          <PrivyTransactionForm cookieAuthenticated={false} />
        ) : (
          <div className="transaction-form-disabled">
            <p>Please login first to send transactions</p>
          </div>
        )}
      </section>
    </>
  )
}

export default PrivySDKTab
