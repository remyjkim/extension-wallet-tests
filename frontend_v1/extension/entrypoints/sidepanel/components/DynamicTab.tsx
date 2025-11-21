import { DynamicContextProvider, useDynamicContext } from '@dynamic-labs/sdk-react-core'
import { EthereumWalletConnectors } from '@dynamic-labs/ethereum'
import DynamicTransactionForm from './DynamicTransactionForm'
import { useEffect, useState } from 'react'
import { browser } from 'wxt/browser'

type Network = 'base' | 'base-sepolia'

function DynamicTab() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedNetwork, setSelectedNetwork] = useState<Network>('base-sepolia')

  // Listen for auth completion from auth window and refresh the context
  useEffect(() => {
    const handleMessage = (message: any) => {
      if (message.type === 'DYNAMIC_AUTH_COMPLETE') {
        console.log('Dynamic auth completed, refreshing context...')
        // Force remount of DynamicContextProvider to pick up new auth state
        setRefreshKey(prev => prev + 1)
      }
    }

    browser.runtime.onMessage.addListener(handleMessage)
    return () => browser.runtime.onMessage.removeListener(handleMessage)
  }, [])

  return (
    <DynamicContextProvider
      key={refreshKey}
      settings={{
        environmentId: import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID || '',
        walletConnectors: [EthereumWalletConnectors],
        // @ts-ignore - evmNetworks is supported but not in types
        overrides: {
          evmNetworks: [
            {
              blockExplorerUrls: ['https://basescan.org'],
              chainId: 8453,
              chainName: 'Base',
              iconUrls: ['https://avatars.githubusercontent.com/u/108554348?s=280&v=4'],
              name: 'Base',
              nativeCurrency: {
                decimals: 18,
                name: 'Ether',
                symbol: 'ETH',
              },
              networkId: 8453,
              rpcUrls: ['https://mainnet.base.org', 'https://base.llamarpc.com'],
              vanityName: 'Base',
            },
            {
              blockExplorerUrls: ['https://sepolia.basescan.org'],
              chainId: 84532,
              chainName: 'Base Sepolia',
              iconUrls: ['https://avatars.githubusercontent.com/u/108554348?s=280&v=4'],
              name: 'Base Sepolia',
              nativeCurrency: {
                decimals: 18,
                name: 'Ether',
                symbol: 'ETH',
              },
              networkId: 84532,
              rpcUrls: ['https://base-sepolia.blockpi.network/v1/rpc/public', 'https://sepolia.base.org'],
              vanityName: 'Base Sepolia',
            },
          ],
        },
      }}
    >
      <DynamicTabContent selectedNetwork={selectedNetwork} setSelectedNetwork={setSelectedNetwork} />
    </DynamicContextProvider>
  )
}

interface DynamicTabContentProps {
  selectedNetwork: Network
  setSelectedNetwork: (network: Network) => void
}

function DynamicTabContent({ selectedNetwork, setSelectedNetwork }: DynamicTabContentProps) {
  const { user, primaryWallet, setShowAuthFlow, handleLogOut } = useDynamicContext()

  const openAuthWindow = () => {
    // Open auth window for Dynamic - use chrome extension URL
    const authUrl = `chrome-extension://${browser.runtime.id}/auth.html#dynamic`
    browser.windows.create({
      url: authUrl,
      type: 'popup',
      width: 450,
      height: 650,
    })
  }

  return (
    <>
      <section className="wallet-section">
        <h2>1. Dynamic Authentication</h2>
        <p>Authenticate with Dynamic using Google OAuth or connect an external wallet</p>
        
        {!user ? (
          <button 
            onClick={openAuthWindow} 
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: '#5D5FEF',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              marginTop: '16px'
            }}
          >
            Login with Dynamic
          </button>
        ) : (
          <div>
            <div className="account-info" style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px', border: '2px solid #86efac', marginTop: '16px' }}>
              <h3 style={{ color: '#16a34a', fontWeight: '600', marginBottom: '12px', fontSize: '1.2rem' }}>
                ✓ Authenticated
              </h3>

              <div style={{ background: 'white', padding: '12px', borderRadius: '6px', marginBottom: '12px' }}>
                <label style={{ display: 'block', color: '#166534', fontSize: '0.8rem', fontWeight: '600', marginBottom: '6px' }}>
                  USER ID:
                </label>
                <code style={{ display: 'block', fontSize: '0.75rem', color: '#166534', wordBreak: 'break-all' }}>
                  {user.userId}
                </code>
              </div>

              {primaryWallet && (
                <div style={{ background: 'white', padding: '12px', borderRadius: '6px', marginBottom: '12px' }}>
                  <label style={{ display: 'block', color: '#166534', fontSize: '0.8rem', fontWeight: '600', marginBottom: '6px' }}>
                    WALLET ADDRESS:
                  </label>
                  <code style={{ display: 'block', fontSize: '0.75rem', color: '#166534', wordBreak: 'break-all' }}>
                    {primaryWallet.address}
                  </code>
                </div>
              )}
            </div>
            
            <button 
              onClick={handleLogOut}
              style={{
                padding: '8px 16px',
                fontSize: '14px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500',
                marginTop: '12px'
              }}
            >
              Logout
            </button>
            
            <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '500' }}>
                <span>Network:</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setSelectedNetwork('base-sepolia')}
                    style={{
                      padding: '6px 12px',
                      fontSize: '14px',
                      backgroundColor: selectedNetwork === 'base-sepolia' ? '#5D5FEF' : '#e0e0e0',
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
                      backgroundColor: selectedNetwork === 'base' ? '#5D5FEF' : '#e0e0e0',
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
          </div>
        )}
      </section>

      <section className="transaction-section">
        <h2>2. Sign Transaction</h2>
        <p>Once authenticated, you can test transaction signing below</p>
        {user && primaryWallet ? (
          <DynamicTransactionForm network={selectedNetwork} />
        ) : (
          <div className="transaction-form-disabled">
            <p>Please login first to send transactions</p>
          </div>
        )}
      </section>
    </>
  )
}

export default DynamicTab
