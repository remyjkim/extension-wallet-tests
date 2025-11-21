import { useState } from 'react'
import { PrivyProvider } from '@privy-io/react-auth'
import { WagmiProvider } from '@privy-io/wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { privyAppId, privyWagmiConfig } from './lib/privy-config'
import AuthComponent from './components/AuthComponent'
import DynamicAuthComponent from './components/DynamicAuthComponent'
import './App.css'

const queryClient = new QueryClient()

type TabType = 'cdp' | 'thirdweb' | 'others'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('cdp')
  const [othersSubTab, setOthersSubTab] = useState<'privy' | 'dynamic'>('privy')

  return (
    <div className="app">
      <header className="app-header">
        <h1>WXT Wallet Integration</h1>
        <p>Test different wallet integration methods</p>
      </header>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'cdp' ? 'active' : ''}`}
          onClick={() => setActiveTab('cdp')}
        >
          CDP
        </button>
        <button
          className={`tab ${activeTab === 'thirdweb' ? 'active' : ''}`}
          onClick={() => setActiveTab('thirdweb')}
        >
          Thirdweb
        </button>
        <button
          className={`tab ${activeTab === 'others' ? 'active' : ''}`}
          onClick={() => setActiveTab('others')}
        >
          Others
        </button>
      </div>

      <main className="app-main">
        {activeTab === 'cdp' ? (
          <div>
            <h2>CDP Integration</h2>
            <p>CDP integration coming soon...</p>
          </div>
        ) : activeTab === 'thirdweb' ? (
          <div>
            <h2>Thirdweb Integration</h2>
            <p>Thirdweb integration coming soon...</p>
          </div>
        ) : (
          <div>
            <div className="sub-tabs" style={{ marginBottom: '20px' }}>
              <button
                className={`tab ${othersSubTab === 'privy' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('privy')}
              >
                Privy
              </button>
              <button
                className={`tab ${othersSubTab === 'dynamic' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('dynamic')}
              >
                Dynamic
              </button>
            </div>
            
            {othersSubTab === 'privy' ? (
              <PrivyProvider
                appId={privyAppId}
                config={{
                  appearance: {
                    theme: 'light',
                    accentColor: '#676FFF',
                  },
                  embeddedWallets: {
                    ethereum: {
                      createOnLogin: 'users-without-wallets',
                    },
                  },
                }}
              >
                <QueryClientProvider client={queryClient}>
                  <WagmiProvider config={privyWagmiConfig}>
                    <AuthComponent />
                  </WagmiProvider>
                </QueryClientProvider>
              </PrivyProvider>
            ) : (
              <DynamicAuthComponent />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
