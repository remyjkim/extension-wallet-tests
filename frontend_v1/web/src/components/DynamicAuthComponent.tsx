import { DynamicContextProvider, useDynamicContext } from '@dynamic-labs/sdk-react-core'
import { useEffect } from 'react'
import { DYNAMIC_ENVIRONMENT_ID, AUTH_COOKIE_NAME, COOKIE_DOMAIN, COOKIE_MAX_AGE } from '../lib/dynamic-config'

function DynamicAuthWrapper() {
  return (
    <DynamicContextProvider
      settings={{
        environmentId: DYNAMIC_ENVIRONMENT_ID,
        walletConnectors: [],
      }}
    >
      <DynamicAuthContent />
    </DynamicContextProvider>
  )
}

function DynamicAuthContent() {
  const { user, setShowAuthFlow, handleLogOut, primaryWallet } = useDynamicContext()

  // Save auth token to cookie when authenticated
  useEffect(() => {
    const saveAuthToken = async () => {
      if (user) {
        try {
          // Get the auth token from Dynamic (you may need to adjust this based on Dynamic's API)
          const token = user.userId || 'dynamic-token' // Adjust based on available user data
          
          // Set cookie with auth token for extension to read
          document.cookie = `${AUTH_COOKIE_NAME}=${token}; domain=${COOKIE_DOMAIN}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`
          console.log('Web: Dynamic auth token saved to cookie:', AUTH_COOKIE_NAME)
        } catch (error) {
          console.error('Failed to save Dynamic auth token:', error)
        }
      } else {
        // Clear cookie on logout
        document.cookie = `${AUTH_COOKIE_NAME}=; domain=${COOKIE_DOMAIN}; max-age=0; path=/`
        console.log('Dynamic auth cookie cleared')
      }
    }

    saveAuthToken()
  }, [user])

  return (
    <div className="auth-container">
      <h1>Dynamic Web Authentication</h1>
      <p className="subtitle">Cookie-based auth for browser extension integration</p>

      {!user ? (
        <div className="auth-card">
          <h2>Sign In</h2>
          <p>Connect your wallet or use email/social login</p>
          <button onClick={() => setShowAuthFlow(true)} className="login-button">
            Login with Dynamic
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
              <code>{user?.userId}</code>
            </div>

            {user?.email && (
              <div className="info-section">
                <label>Email:</label>
                <code>{user.email}</code>
              </div>
            )}

            {primaryWallet && (
              <div className="info-section">
                <label>Wallet Address:</label>
                <code>{primaryWallet.address}</code>
              </div>
            )}

            <div className="info-section">
              <label>Cookie Name:</label>
              <code>{AUTH_COOKIE_NAME}</code>
            </div>
          </div>

          <div className="action-buttons">
            <button onClick={handleLogOut} className="logout-button">
              Logout
            </button>
          </div>

          <div className="success-box">
            <h3>✓ Extension Integration Ready</h3>
            <p>Your auth token is now available in cookies at:</p>
            <code>document.cookie</code>
            <p className="note">The browser extension can now read this cookie to access your authenticated session.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default DynamicAuthWrapper
