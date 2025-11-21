import { usePrivy, useWallets } from '@privy-io/react-auth'
import { useEffect, useState } from 'react'
import { useSendTransaction } from 'wagmi'
import { AUTH_COOKIE_NAME, COOKIE_DOMAIN, COOKIE_MAX_AGE } from '../lib/privy-config'

function AuthComponent() {
  const { ready, authenticated, login, logout, user, getAccessToken } = usePrivy()
  const { wallets } = useWallets()
  const { sendTransaction } = useSendTransaction()
  const [txStatus, setTxStatus] = useState<string>('')

  // Listen for transaction requests from extension iframe
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      // Verify origin
      if (event.origin !== window.location.origin) return

      if (event.data.type === 'SIGN_TRANSACTION') {
        console.log('Web: Received transaction request:', event.data.transaction)
        setTxStatus('Signing transaction...')

        if (!authenticated || wallets.length === 0) {
          const error = 'Please authenticate first'
          setTxStatus(`Error: ${error}`)
          window.parent.postMessage(
            { type: 'TRANSACTION_ERROR', error },
            '*'
          )
          return
        }

        try {
          const { transaction } = event.data
          
          // Send transaction using wagmi
          sendTransaction(
            {
              to: transaction.to,
              value: BigInt(transaction.value),
            },
            {
              onSuccess: (hash) => {
                console.log('Web: Transaction sent successfully:', hash)
                setTxStatus(`✅ Transaction sent! Hash: ${hash}`)
                
                // Notify parent (extension)
                window.parent.postMessage(
                  { type: 'TRANSACTION_SUCCESS', hash },
                  '*'
                )
              },
              onError: (error) => {
                console.error('Web: Transaction error:', error)
                const errorMsg = error.message || 'Transaction failed'
                setTxStatus(`❌ Error: ${errorMsg}`)
                
                // Notify parent (extension)
                window.parent.postMessage(
                  { type: 'TRANSACTION_ERROR', error: errorMsg },
                  '*'
                )
              }
            }
          )
        } catch (error: any) {
          console.error('Web: Failed to process transaction:', error)
          const errorMsg = error.message || 'Failed to process transaction'
          setTxStatus(`❌ Error: ${errorMsg}`)
          
          window.parent.postMessage(
            { type: 'TRANSACTION_ERROR', error: errorMsg },
            '*'
          )
        }
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [authenticated, wallets, sendTransaction])

  // Save auth token to cookie and extension storage when authenticated
  useEffect(() => {
    const saveAuthToken = async () => {
      if (authenticated) {
        try {
          const token = await getAccessToken()
          if (token) {
            // Set cookie with auth token for extension to read
            document.cookie = `${AUTH_COOKIE_NAME}=${token}; domain=${COOKIE_DOMAIN}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`
            console.log('Web: Auth token saved to cookie:', AUTH_COOKIE_NAME)

            // Always try to save to extension storage if available (chrome.storage will only work in extension context)
            try {
              const chromeStorage = (window as any).chrome?.storage
              if (chromeStorage) {
                console.log('Web: Chrome storage detected, saving token...')
                await chromeStorage.local.set({
                  authToken: token,
                  expiresAt: Math.floor(Date.now() / 1000) + COOKIE_MAX_AGE,
                  lastUpdated: Date.now(),
                })
                console.log('Web: Token saved to extension storage successfully')
              } else {
                console.log('Web: Chrome storage not available (normal web usage)')
              }
            } catch (storageError) {
              console.error('Web: Failed to save to extension storage:', storageError)
            }
          }
        } catch (error) {
          console.error('Failed to get access token:', error)
        }
      } else {
        // Clear cookie on logout
        document.cookie = `${AUTH_COOKIE_NAME}=; domain=${COOKIE_DOMAIN}; max-age=0; path=/`
        console.log('Auth cookie cleared')
      }
    }

    saveAuthToken()
  }, [authenticated, getAccessToken])

  if (!ready) {
    return (
      <div className="auth-loading">
        <p>Loading Privy...</p>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <h1>Privy Web Authentication</h1>
      <p className="subtitle">Cookie-based auth for browser extension integration</p>

      {!authenticated ? (
        <div className="auth-card">
          <h2>Sign In</h2>
          <p>Connect your wallet or use email/social login</p>
          <button onClick={login} className="login-button">
            Login with Privy
          </button>
          <div className="info-box">
            <h3>How it works:</h3>
            <ul>
              <li>Authenticate on this website</li>
              <li>Auth token saved to browser cookie</li>
              <li>Extension reads the cookie for seamless integration</li>
              <li>Cookie auto-refreshes with 7-day lifespan</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="auth-card authenticated">
          <h2>✓ Authenticated</h2>
          
          <div className="user-info">
            <div className="info-section">
              <label>User ID:</label>
              <code>{user?.id}</code>
            </div>

            {user?.email && (
              <div className="info-section">
                <label>Email:</label>
                <code>{user.email.address}</code>
              </div>
            )}

            {wallets.length > 0 && (
              <div className="info-section">
                <label>Wallet Address:</label>
                <code>{wallets[0].address}</code>
              </div>
            )}

            <div className="info-section">
              <label>Cookie Name:</label>
              <code>{AUTH_COOKIE_NAME}</code>
            </div>
          </div>

          <div className="action-buttons">
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>

          {/* Transaction Status */}
          {txStatus && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              background: txStatus.includes('✅') ? '#dcfce7' : txStatus.includes('❌') ? '#fee2e2' : '#fef3c7',
              border: `2px solid ${txStatus.includes('✅') ? '#86efac' : txStatus.includes('❌') ? '#fca5a5' : '#fcd34d'}`,
              borderRadius: '8px',
              fontSize: '0.9rem',
              wordBreak: 'break-all'
            }}>
              <strong>Transaction Status:</strong>
              <p style={{ margin: '8px 0 0 0' }}>{txStatus}</p>
            </div>
          )}

          <div className="success-box">
            <h3>✓ Extension Integration Ready</h3>
            <p>Your auth token is now available in cookies at:</p>
            <code>document.cookie</code>
            <p className="note">The browser extension can now read this cookie to access your authenticated session.</p>
            <p className="note" style={{ marginTop: '8px' }}>The extension can also send transactions to this iframe for signing!</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuthComponent
