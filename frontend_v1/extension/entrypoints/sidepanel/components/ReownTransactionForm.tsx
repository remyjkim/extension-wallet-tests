import { useState } from 'react'
import { useAppKitAccount } from '@reown/appkit/react'
import { useSendTransaction } from 'wagmi'
import { parseEther } from 'viem'
import './TransactionForm.css'

function ReownTransactionForm() {
  const { address, isConnected } = useAppKitAccount()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [txError, setTxError] = useState<string | null>(null)

  const { sendTransaction, isPending } = useSendTransaction()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!toAddress || !amount || !isConnected) {
      alert('Please fill in all fields and connect your wallet')
      return
    }

    setTxHash(null)
    setTxError(null)

    try {
      sendTransaction(
        {
          to: toAddress as `0x${string}`,
          value: parseEther(amount),
        },
        {
          onSuccess: (hash) => {
            setTxHash(hash)
            setToAddress('')
            setAmount('')
          },
          onError: (error) => {
            console.error('Transaction error:', error)
            setTxError(error.message || 'Transaction failed')
          }
        }
      )
    } catch (err: any) {
      console.error('Transaction error:', err)
      setTxError(err.message || 'Transaction failed')
    }
  }

  if (!isConnected) {
    return (
      <div className="transaction-form-disabled">
        <p>Please connect your wallet first to send transactions</p>
      </div>
    )
  }

  return (
    <div className="transaction-form">
      <div className="account-info">
        <p><strong>Your Wallet Address:</strong></p>
        <code>{address}</code>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="toAddress">Recipient Address:</label>
          <input
            id="toAddress"
            type="text"
            placeholder="0x..."
            value={toAddress}
            onChange={(e) => {
              setToAddress(e.target.value)
              setTxHash(null)
              setTxError(null)
            }}
            disabled={isPending}
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (ETH):</label>
          <input
            id="amount"
            type="text"
            placeholder="0.001"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setTxHash(null)
              setTxError(null)
            }}
            disabled={isPending}
          />
        </div>

        <button 
          type="submit" 
          disabled={isPending || !toAddress || !amount}
          className="submit-button"
        >
          {isPending ? 'Sending transaction...' : 'Sign & Send Transaction'}
        </button>
      </form>

      {txHash && (
        <div className="transaction-status">
          <p><strong>Transaction Sent!</strong></p>
          <code>{txHash}</code>
          <p className="status-success">✓ Check on Base Sepolia Explorer</p>
        </div>
      )}

      {txError && (
        <div className="transaction-error">
          <p><strong>Transaction Failed:</strong></p>
          <p>{txError}</p>
        </div>
      )}

      <div className="testnet-info">
        <p><strong>Note:</strong> This uses Base Sepolia testnet. Get free testnet ETH from:</p>
        <a href="https://www.alchemy.com/faucets/base-sepolia" target="_blank" rel="noopener noreferrer">
          Base Sepolia Faucet →
        </a>
      </div>
    </div>
  )
}

export default ReownTransactionForm
