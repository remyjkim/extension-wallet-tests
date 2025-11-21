import { useRef, useState } from 'react'
import { parseEther } from 'viem'

function PrivyTab() {
  return <PrivyTabContent />
}

function PrivyTabContent() {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [toAddress, setToAddress] = useState('')
  const [status, setStatus] = useState<string>('')

  const handleSendTransaction = () => {
    if (!toAddress) {
      alert('Please enter a recipient address')
      return
    }

    // Construct transaction for Base Sepolia
    const transaction = {
      to: toAddress as `0x${string}`,
      value: parseEther('0.0001').toString(), // 0.0001 ETH
      chainId: 84532, // Base Sepolia
    }

    // Send transaction to iframe via postMessage
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: 'SIGN_TRANSACTION',
          transaction,
        },
        'http://localhost:3000'
      )
      setStatus('Transaction sent to iframe for signing...')
      console.log('Transaction sent to iframe:', transaction)
    }
  }

  // Listen for responses from iframe
  window.addEventListener('message', (event) => {
    if (event.origin !== 'http://localhost:3000') return

    if (event.data.type === 'TRANSACTION_SUCCESS') {
      setStatus(`✅ Transaction sent! Hash: ${event.data.hash}`)
      console.log('Transaction success:', event.data.hash)
    } else if (event.data.type === 'TRANSACTION_ERROR') {
      setStatus(`❌ Transaction failed: ${event.data.error}`)
      console.error('Transaction error:', event.data.error)
    }
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ marginBottom: '16px', padding: '16px', background: '#f0f9ff', borderRadius: '8px', border: '2px solid #7dd3fc' }}>
        <h2 style={{ color: '#0369a1', marginBottom: '8px' }}>Privy Web Integration</h2>
        <p style={{ color: '#075985', fontSize: '0.9rem', marginBottom: '12px' }}>
          Authenticate with Privy in the iframe below, then send a transaction from the extension!
        </p>

        {/* Transaction Form */}
        <div style={{ background: 'white', padding: '12px', borderRadius: '6px', marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0369a1' }}>
            Send 0.0001 ETH on Base Sepolia:
          </label>
          <input
            type="text"
            placeholder="Recipient address (0x...)"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #cbd5e1',
              marginBottom: '8px',
              fontSize: '0.9rem'
            }}
          />
          <button
            onClick={handleSendTransaction}
            style={{
              width: '100%',
              padding: '10px',
              background: '#0284c7',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Send Transaction to Iframe
          </button>
        </div>

        {/* Status */}
        {status && (
          <div style={{
            padding: '12px',
            background: status.includes('✅') ? '#dcfce7' : status.includes('❌') ? '#fee2e2' : '#fef3c7',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: '#374151',
            wordBreak: 'break-all'
          }}>
            {status}
          </div>
        )}
      </div>
      
      <iframe
        ref={iframeRef}
        src="http://localhost:3000/auth/privy"
        style={{
          width: '100%',
          minHeight: '600px',
          flex: 1,
          border: '2px solid #e5e7eb',
          borderRadius: '8px',
          background: 'white'
        }}
        title="Privy Authentication"
        allow="clipboard-write; payment; publickey-credentials-get"
      />
    </div>
  )
}

export default PrivyTab
