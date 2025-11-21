import { useState } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import { parseEther } from 'viem'
import './TransactionForm.css'

interface PrivyTransactionFormProps {
  cookieAuthenticated: boolean
}

function PrivyTransactionForm({ cookieAuthenticated }: PrivyTransactionFormProps) {
  const { authenticated, user, login } = usePrivy()
  const { wallets } = useWallets()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState('')
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const wallet = wallets.length > 0 ? wallets[0] : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!toAddress || !amount) {
      setError('Please fill in all fields')
      return
    }

    if (!wallet) {
      setError('No wallet available')
      return
    }

    try {
      setError('')
      setIsPending(true)
      setTxHash('')
      setIsConfirmed(false)
      
      console.log('Sending transaction with Privy wallet...')
      
      // Switch to Sepolia testnet
      await wallet.switchChain(11155111)
      
      // Get the provider from Privy wallet
      const provider = await wallet.getEthereumProvider()
      
      // Send transaction using the provider
      const txRequest = {
        to: toAddress,
        value: parseEther(amount).toString(),
      }
      
      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [txRequest],
      })
      
      console.log('Transaction sent:', txHash)
      setTxHash(txHash as string)
      setIsPending(false)
      setIsConfirming(true)
      
      // Poll for transaction receipt
      let receipt = null
      while (!receipt) {
        try {
          receipt = await provider.request({
            method: 'eth_getTransactionReceipt',
            params: [txHash],
          })
          if (!receipt) {
            await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds before retry
          }
        } catch (err) {
          console.error('Error checking receipt:', err)
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
      }
      
      console.log('Transaction confirmed:', receipt)
      
      setIsConfirming(false)
      setIsConfirmed(true)
    } catch (err: any) {
      console.error('Transaction error:', err)
      setError(err.message || 'Transaction failed')
      setIsPending(false)
      setIsConfirming(false)
    }
  }

  // If cookie authenticated but not Privy authenticated in extension
  if (cookieAuthenticated && !authenticated) {
    return (
      <div className="transaction-form-disabled">
        <div style={{ background: '#fef3c7', padding: '16px', borderRadius: '8px', border: '2px solid #fcd34d' }}>
          <h3 style={{ color: '#92400e', fontWeight: '600', marginBottom: '8px', fontSize: '1rem' }}>
            ⚠️ Additional Step Required
          </h3>
          <p style={{ color: '#78350f', fontSize: '0.9rem', marginBottom: '12px' }}>
            You're authenticated via cookie, but to sign transactions you need to authenticate with Privy directly in the extension.
          </p>
          <button onClick={login} className="submit-button" style={{ width: '100%' }}>
            🔓 Authenticate in Extension
          </button>
        </div>
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="transaction-form-disabled">
        <p>Please login with Privy first to send transactions</p>
      </div>
    )
  }

  if (!wallet) {
    return (
      <div className="transaction-form-disabled">
        <p>No wallet available. Please ensure you have an embedded wallet created.</p>
      </div>
    )
  }

  return (
    <div className="transaction-form">
      <div className="account-info">
        <p><strong>Privy User:</strong></p>
        <code>{user?.id}</code>
        <p><strong>Wallet Address:</strong></p>
        <code>{wallet.address}</code>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="toAddress">Recipient Address:</label>
          <input
            id="toAddress"
            type="text"
            placeholder="0x..."
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            disabled={isPending || isConfirming}
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (ETH):</label>
          <input
            id="amount"
            type="text"
            placeholder="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isPending || isConfirming}
          />
        </div>

        <button 
          type="submit" 
          disabled={isPending || isConfirming}
          className="submit-button"
        >
          {isPending ? 'Confirming...' : isConfirming ? 'Waiting for confirmation...' : 'Sign & Send Transaction'}
        </button>
      </form>

      {txHash && (
        <div className="transaction-status">
          <p><strong>Transaction Hash:</strong></p>
          <code>{txHash}</code>
          {isConfirming && <p className="status-pending">Waiting for confirmation...</p>}
          {isConfirmed && <p className="status-success">Transaction confirmed!</p>}
        </div>
      )}

      {error && (
        <div className="transaction-error">
          <p><strong>Error:</strong></p>
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}

export default PrivyTransactionForm
