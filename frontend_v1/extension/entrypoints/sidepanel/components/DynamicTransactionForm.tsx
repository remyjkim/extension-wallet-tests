import { useState } from 'react'
import { useDynamicContext } from '@dynamic-labs/sdk-react-core'
import { isEthereumWallet } from '@dynamic-labs/ethereum'
import { parseEther } from 'viem'

type Network = 'base' | 'base-sepolia'

interface DynamicTransactionFormProps {
  network?: Network
}

const NETWORK_CONFIG = {
  'base': { chainId: 8453, name: 'Base' },
  'base-sepolia': { chainId: 84532, name: 'Base Sepolia' }
} as const

function DynamicTransactionForm({ network = 'base-sepolia' }: DynamicTransactionFormProps) {
  const { primaryWallet, user } = useDynamicContext()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const networkConfig = NETWORK_CONFIG[network]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!primaryWallet || !user) {
      setError('Please authenticate first')
      return
    }

    if (!isEthereumWallet(primaryWallet)) {
      setError('Please use an Ethereum wallet')
      return
    }

    if (!toAddress || !amount) {
      setError('Please fill in all fields')
      return
    }

    try {
      setLoading(true)
      
      // Switch to the selected network first
      try {
        // Pass chain ID directly as number
        await primaryWallet.switchNetwork(networkConfig.chainId)
        console.log(`Switched to ${networkConfig.name} (chain ID: ${networkConfig.chainId})`)
      } catch (switchError: any) {
        console.error('Network switch error:', switchError)
        // If network switch fails, prompt user to manually switch
        setError(`Failed to switch to ${networkConfig.name}. Please manually switch your wallet to ${networkConfig.name} and try again.`)
        return
      }
      
      // Get wallet and public clients from Dynamic
      const walletClient = await primaryWallet.getWalletClient()
      const publicClient = await primaryWallet.getPublicClient()

      // Verify we're on the correct chain
      const currentChainId = await walletClient.getChainId()
      console.log('Current chain ID:', currentChainId, 'Expected:', networkConfig.chainId)
      
      if (currentChainId !== networkConfig.chainId) {
        setError(`Wallet is on wrong network. Expected ${networkConfig.name} (${networkConfig.chainId}), but got ${currentChainId}. Please switch networks in your wallet.`)
        return
      }

      // Prepare the transaction (without chain property)
      const transaction = {
        to: toAddress as `0x${string}`,
        value: parseEther(amount),
      }

      // Send the transaction
      const hash = await walletClient.sendTransaction(transaction)

      setSuccess(`Transaction sent on ${networkConfig.name}! Hash: ${hash}`)
      console.log('Transaction hash:', hash)
      
      // Try to get receipt but don't fail if it doesn't work
      try {
        const receipt = await publicClient.getTransactionReceipt({ hash })
        console.log('Transaction receipt:', receipt)
      } catch (receiptError) {
        console.warn('Could not fetch transaction receipt:', receiptError)
        // Transaction was still sent successfully, just couldn't verify the receipt
      }
      
      setToAddress('')
      setAmount('')
    } catch (err: any) {
      console.error('Transaction error:', err)
      setError(err.message || 'Failed to send transaction')
    } finally {
      setLoading(false)
    }
  }

  if (!user || !primaryWallet) {
    return (
      <div className="transaction-form-disabled">
        <p>Please login first to send transactions</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
          Recipient Address:
        </label>
        <input
          type="text"
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          placeholder="0x..."
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '2px solid #e5e7eb',
            fontSize: '0.9rem',
          }}
        />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
          Amount (ETH):
        </label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.001"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '2px solid #e5e7eb',
            fontSize: '0.9rem',
          }}
        />
      </div>

      {error && (
        <div style={{
          padding: '12px',
          marginBottom: '16px',
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          borderRadius: '8px',
          color: '#991b1b',
          fontSize: '0.9rem',
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: '12px',
          marginBottom: '16px',
          background: '#d1fae5',
          border: '1px solid #6ee7b7',
          borderRadius: '8px',
          color: '#065f46',
          fontSize: '0.9rem',
          wordBreak: 'break-all',
        }}>
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !toAddress || !amount}
        className="submit-button"
        style={{ width: '100%' }}
      >
        {loading ? 'Sending...' : 'Send Transaction'}
      </button>
    </form>
  )
}

export default DynamicTransactionForm
