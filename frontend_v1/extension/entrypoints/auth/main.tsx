import React from 'react'
import ReactDOM from 'react-dom/client'
import { PrivyProvider, usePrivy, useLogin } from '@privy-io/react-auth'
import { DynamicContextProvider, useDynamicContext, DynamicWidget } from '@dynamic-labs/sdk-react-core'
import { EthereumWalletConnectors } from '@dynamic-labs/ethereum'
import { useEffect } from 'react'
import { browser } from 'wxt/browser'

const PrivyAuthContent = () => {
  const { authenticated, ready } = usePrivy()
  const { login } = useLogin({
    onComplete: () => {
      // Close this auth window and notify the popup
      browser.runtime.sendMessage({ type: 'PRIVY_AUTH_COMPLETE' })
      window.close()
    },
    onError: (error) => {
      console.error('Privy login error:', error)
      browser.runtime.sendMessage({ type: 'PRIVY_AUTH_ERROR', error: String(error) })
      window.close()
    }
  })

  // Auto-trigger login when opened for authentication
  useEffect(() => {
    if (ready && !authenticated) {
      login()
    } else if (ready && authenticated) {
      // Already authenticated, just close
      browser.runtime.sendMessage({ type: 'PRIVY_AUTH_COMPLETE' })
      window.close()
    }
  }, [authenticated, ready, login])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <p>Authenticating with Privy...</p>
    </div>
  )
}

const DynamicAuthContent = () => {
  const { user, primaryWallet, setShowAuthFlow } = useDynamicContext()

  // Auto-trigger auth flow when opened
  useEffect(() => {
    setShowAuthFlow(true)
  }, [setShowAuthFlow])

  // Send completion message when authenticated
  // Dynamic SDK automatically persists auth state via cookies/localStorage
  useEffect(() => {
    if (user && primaryWallet) {
      console.log('Dynamic auth completed:', user.userId, primaryWallet.address)
      // Signal to the sidepanel that auth is complete
      browser.runtime.sendMessage({ 
        type: 'DYNAMIC_AUTH_COMPLETE',
        user: user.userId,
        wallet: primaryWallet.address
      })
      // Don't close immediately, let user see the success state
      setTimeout(() => {
        window.close()
      }, 1000)
    }
  }, [user, primaryWallet])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    }}>
      <DynamicWidget />
    </div>
  )
}

const AuthWindow = () => {
  // Check URL hash to determine which auth to use
  const authType = window.location.hash.slice(1) // Remove the # character
  
  if (authType === 'dynamic') {
    return (
      <DynamicContextProvider
        settings={{
          environmentId: import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID || '',
          walletConnectors: [EthereumWalletConnectors],
        }}
      >
        <DynamicAuthContent />
      </DynamicContextProvider>
    )
  }

  // Default to Privy
  return (
    <PrivyProvider
      appId={import.meta.env.VITE_PRIVY_APP_ID || 'cmedjoj0v00a9kz0blz8iytkz'}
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
      <PrivyAuthContent />
    </PrivyProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthWindow />
  </React.StrictMode>
)
