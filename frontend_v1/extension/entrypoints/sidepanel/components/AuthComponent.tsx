import { AuthButton } from '@coinbase/cdp-react/components/AuthButton'
import { useIsSignedIn, useSignOut } from '@coinbase/cdp-hooks'
import './AuthComponent.css'

function AuthComponent() {
  const { isSignedIn } = useIsSignedIn()
  const { signOut } = useSignOut()

  if (isSignedIn) {
    return (
      <div className="auth-container">
        <div className="auth-success">
          <p>✓ You're signed in and your embedded wallet is ready!</p>
          <button onClick={() => signOut()} className="signout-button">
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-prompt">
        <p>Sign in with your email to create or access your embedded wallet</p>
        <AuthButton />
      </div>
    </div>
  )
}

export default AuthComponent
