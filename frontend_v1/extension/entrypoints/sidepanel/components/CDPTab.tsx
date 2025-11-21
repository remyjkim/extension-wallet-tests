import { useState } from 'react'
import { useIsSignedIn } from '@coinbase/cdp-hooks'
import AuthComponent from './AuthComponent'
import TransactionForm from './TransactionForm'
import { useX402Payment } from '../../../hooks/useX402Payment'

interface ApiResponse {
  data?: string
  message?: string
  [key: string]: any
}

type Network = 'base' | 'base-sepolia'

function CDPTab() {
  const { isSignedIn } = useIsSignedIn()
  const [selectedNetwork, setSelectedNetwork] = useState<Network>('base-sepolia')
  const { makeX402Request, isProcessing, error } = useX402Payment(selectedNetwork)
  const [apiEndpoint, setApiEndpoint] = useState('')
  const [response, setResponse] = useState<ApiResponse | null>(null)

  const handleX402Request = async () => {
    if (!apiEndpoint) {
      alert('Please enter an API endpoint')
      return
    }

    try {
      setResponse(null)
      const data = await makeX402Request<ApiResponse>(apiEndpoint, {
        method: 'GET',
      })
      setResponse(data)
    } catch (err) {
      console.error('x402 payment failed:', err)
    }
  }

  return (
    <>
      <section className="wallet-section">
        <h2>1. Sign In</h2>
        <p>Sign in with your email to create or access your embedded wallet</p>
        <AuthComponent />
        
        {isSignedIn && (
          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '500' }}>
              <span>Network:</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setSelectedNetwork('base-sepolia')}
                  style={{
                    padding: '6px 12px',
                    fontSize: '14px',
                    backgroundColor: selectedNetwork === 'base-sepolia' ? '#0052ff' : '#e0e0e0',
                    color: selectedNetwork === 'base-sepolia' ? 'white' : '#333',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500',
                  }}
                >
                  Base Sepolia
                </button>
                <button
                  onClick={() => setSelectedNetwork('base')}
                  style={{
                    padding: '6px 12px',
                    fontSize: '14px',
                    backgroundColor: selectedNetwork === 'base' ? '#0052ff' : '#e0e0e0',
                    color: selectedNetwork === 'base' ? 'white' : '#333',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500',
                  }}
                >
                  Base
                </button>
              </div>
            </label>
          </div>
        )}
      </section>

      <section className="transaction-section">
        <h2>2. x402 Payment</h2>
        <p>Make micropayments to access premium API endpoints</p>
        
        {isSignedIn ? (
          <div style={{ marginTop: '16px' }}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                API Endpoint:
              </label>
              <input
                type="text"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="https://api.example.com/premium-endpoint"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                }}
              />
            </div>
            
            <button
              onClick={handleX402Request}
              disabled={isProcessing || !apiEndpoint}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                backgroundColor: isProcessing ? '#ccc' : '#0052ff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                fontWeight: '500',
              }}
            >
              {isProcessing ? 'Processing Payment...' : 'Pay & Access Content'}
            </button>

            {error && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#fee',
                border: '1px solid #fcc',
                borderRadius: '6px',
                color: '#c33',
              }}>
                <strong>Error:</strong> {error}
              </div>
            )}

            {response && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#efe',
                border: '1px solid #cfc',
                borderRadius: '6px',
                color: '#363',
              }}>
                <h3 style={{ margin: '0 0 12px 0' }}>✓ Payment Successful!</h3>
                <pre style={{
                  backgroundColor: 'white',
                  padding: '12px',
                  borderRadius: '4px',
                  overflow: 'auto',
                  fontSize: '12px',
                }}>
                  {JSON.stringify(response, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            Please sign in first to make x402 payments
          </p>
        )}
      </section>

      <section className="transaction-section">
        <h2>3. Sign Transaction</h2>
        <p>You can also test regular transaction signing below</p>
        <TransactionForm network={selectedNetwork} />
      </section>
    </>
  )
}

export default CDPTab
