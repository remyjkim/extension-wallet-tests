import { useState } from 'react'
import { useActiveAccount, useSendTransaction } from 'thirdweb/react'
import { prepareTransaction, toWei } from 'thirdweb'
import { createThirdwebClient, defineChain } from 'thirdweb'
import { thirdwebClientId } from '../../../lib/thirdweb-config'
import './TransactionForm.css'

const client = createThirdwebClient({
  clientId: thirdwebClientId,
})

const baseSepolia = defineChain(84532)

function ThirdwebTransactionForm() {
  const account = useActiveAccount()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [txError, setTxError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { mutateAsync: sendTransaction } = useSendTransaction()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!toAddress || !amount || !account) {
      alert('Please fill in all fields and connect your wallet')
      return
    }

    setIsLoading(true)
    setTxHash(null)
    setTxError(null)

    try {
      const transaction = prepareTransaction({
        client,
        chain: baseSepolia,
        to: toAddress,
        value: toWei(amount),
      })

      const result = await sendTransaction(transaction)
      setTxHash(result.transactionHash)
      setToAddress('')
      setAmount('')
    } catch (err: any) {
      console.error('Transaction error:', err)
      setTxError(err.message || 'Transaction failed')
    } finally {
      setIsLoading(false)
    }
  }

  if (!account) {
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
        <code>{account.address}</code>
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
            disabled={isLoading}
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
            disabled={isLoading}
          />
        </div>

        <button 
          type="submit" 
          disabled={isLoading || !toAddress || !amount}
          className="submit-button"
        >
          {isLoading ? 'Sending transaction...' : 'Sign & Send Transaction'}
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

export default ThirdwebTransactionForm
