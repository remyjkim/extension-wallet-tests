import { useState } from 'react'
import { useIsSignedIn, useEvmAddress } from '@coinbase/cdp-hooks'
import { SendEvmTransactionButton } from '@coinbase/cdp-react'
import './TransactionForm.css'

type Network = 'base' | 'base-sepolia'

interface TransactionFormProps {
  network?: Network
}

const NETWORK_CONFIG = {
  'base': { chainId: 8453, name: 'Base' },
  'base-sepolia': { chainId: 84532, name: 'Base Sepolia' }
} as const

function TransactionForm({ network = 'base-sepolia' }: TransactionFormProps) {
  const { isSignedIn } = useIsSignedIn()
  const { evmAddress } = useEvmAddress()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [txError, setTxError] = useState<string | null>(null)
  
  const networkConfig = NETWORK_CONFIG[network]

  if (!isSignedIn) {
    return (
      <div className="transaction-form-disabled">
        <p>Please sign in first to send transactions</p>
      </div>
    )
  }

  if (!evmAddress) {
    return (
      <div className="transaction-form-disabled">
        <p>Loading wallet...</p>
      </div>
    )
  }

  const isFormValid = toAddress && amount && parseFloat(amount) > 0

  return (
    <div className="transaction-form">
      <div className="account-info">
        <p><strong>Your Wallet Address:</strong></p>
        <code>{evmAddress}</code>
      </div>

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
        />
      </div>

      {isFormValid && (
        <SendEvmTransactionButton
          account={evmAddress}
          network={network}
          transaction={{
            to: toAddress as `0x${string}`,
            value: BigInt(Math.floor(parseFloat(amount) * 1e18)),
            chainId: networkConfig.chainId,
            type: 'eip1559' as const
          }}
          onSuccess={(hash) => {
            console.log('Transaction successful:', hash)
            setTxHash(hash)
            setTxError(null)
            setToAddress('')
            setAmount('')
          }}
          onError={(error) => {
            console.error('Transaction failed:', error)
            setTxError(error.message)
            setTxHash(null)
          }}
          pendingLabel="Sending transaction..."
        />
      )}

      {txHash && (
        <div className="transaction-status">
          <p><strong>Transaction Sent!</strong></p>
          <code>{txHash}</code>
          <p className="status-success">✓ Check on BaseScan ({networkConfig.name})</p>
        </div>
      )}

      {txError && (
        <div className="transaction-error">
          <p><strong>Transaction Failed:</strong></p>
          <p>{txError}</p>
        </div>
      )}

      <div className="testnet-info">
        <p><strong>Note:</strong> This uses {networkConfig.name} {network === 'base-sepolia' ? 'testnet' : 'mainnet'}.</p>
        {network === 'base-sepolia' && (
          <>
            <p>Get free testnet ETH from:</p>
            <a href="https://portal.cdp.coinbase.com/products/faucet" target="_blank" rel="noopener noreferrer">
              CDP Faucet →
            </a>
          </>
        )}
      </div>
    </div>
  )
}

export default TransactionForm
