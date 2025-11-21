import { ThirdwebProvider, ConnectButton, useActiveAccount, useActiveWallet } from 'thirdweb/react'
import { createThirdwebClient, defineChain } from 'thirdweb'
import { inAppWallet } from 'thirdweb/wallets'
import { thirdwebClientId } from '../../../lib/thirdweb-config'
import ThirdwebTransactionForm from './ThirdwebTransactionForm'

const client = createThirdwebClient({
  clientId: thirdwebClientId,
})

// Define supported chains
const baseSepolia = defineChain(84532)

const wallets = [
  inAppWallet({
    auth: {
      options: ['email', 'google', 'apple', 'facebook'],
    },
  }),
]

function ThirdwebTab() {
  return (
    <ThirdwebProvider>
      <ThirdwebContent />
    </ThirdwebProvider>
  )
}

function ThirdwebContent() {
  const account = useActiveAccount()
  const wallet = useActiveWallet()

  return (
    <>
      <section className="wallet-section">
        <h2>1. Connect with Thirdweb</h2>
        <p>Sign in with email or social accounts to create an embedded wallet</p>
        
        <div style={{ marginTop: '16px' }}>
          <ConnectButton
            client={client}
            wallets={wallets}
            chains={[baseSepolia]}
            connectButton={{
              label: 'Login with Thirdweb',
            }}
          />
        </div>

        {account && (
          <div className="account-info" style={{ marginTop: '16px' }}>
            <p><strong>Wallet Address:</strong></p>
            <code>{account.address}</code>
            {wallet && (
              <>
                <p><strong>Wallet Type:</strong></p>
                <code>{wallet.id}</code>
              </>
            )}
          </div>
        )}
      </section>

      <section className="transaction-section">
        <h2>2. Sign Transaction</h2>
        <p>Once connected, you can test transaction signing below</p>
        {account ? (
          <ThirdwebTransactionForm />
        ) : (
          <div className="transaction-form-disabled">
            <p>Please connect your wallet first to send transactions</p>
          </div>
        )}
      </section>
    </>
  )
}

export default ThirdwebTab
