import React from 'react'
import ReactDOM from 'react-dom/client'
import { DynamicContextProvider, useDynamicContext } from '@dynamic-labs/sdk-react-core'
import { EthereumWalletConnectors } from '@dynamic-labs/ethereum'
import { browser } from 'wxt/browser'
import { dynamicEnvironmentId } from '../../lib/dynamic-config'

// This component runs in the offscreen document
function OffscreenDynamicAuth() {
  const { primaryWallet, user, handleLogOut } = useDynamicContext()

  // Send authentication state to the sidepanel
  React.useEffect(() => {
    const sendAuthState = () => {
      const authState = {
        type: 'DYNAMIC_AUTH_STATE',
        isAuthenticated: !!user,
        user: user,
        walletAddress: primaryWallet?.address,
      }
      
      // Send message to extension runtime
      browser.runtime.sendMessage(authState).catch((err: any) => {
        console.log('Failed to send auth state:', err)
      })
    }

    sendAuthState()
  }, [user, primaryWallet])

  // Listen for messages from sidepanel
  React.useEffect(() => {
    const handleMessage = (message: any) => {
      if (message.type === 'DYNAMIC_LOGIN_REQUEST') {
        // The Dynamic SDK will handle the login UI automatically
        console.log('Login request received')
      } else if (message.type === 'DYNAMIC_LOGOUT_REQUEST') {
        handleLogOut()
      }
    }

    browser.runtime.onMessage.addListener(handleMessage)
    return () => browser.runtime.onMessage.removeListener(handleMessage)
  }, [handleLogOut])

  return (
    <div>
      <h3>Dynamic Auth Offscreen</h3>
      <p>Status: {user ? 'Authenticated' : 'Not authenticated'}</p>
      {primaryWallet && <p>Wallet: {primaryWallet.address}</p>}
    </div>
  )
}

// Initialize the offscreen document
const root = document.getElementById('dynamic-auth-container')
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <DynamicContextProvider
        settings={{
          environmentId: dynamicEnvironmentId,
          walletConnectors: [EthereumWalletConnectors],
        }}
      >
        <OffscreenDynamicAuth />
      </DynamicContextProvider>
    </React.StrictMode>
  )
}
