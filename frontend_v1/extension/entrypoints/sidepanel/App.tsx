import { CDPReactProvider } from '@coinbase/cdp-react'
import { QueryClientProvider } from '@tanstack/react-query'
import { cdpConfig, queryClient } from '../../lib/config'
import { useState } from 'react'
import CDPTab from './components/CDPTab'
import DynamicTab from './components/DynamicTab'
import PrivySDKTab from './components/PrivySDKTab'
import PrivyTab from './components/PrivyTab'
import ThirdwebTab from './components/ThirdwebTab'
import ReownTab from './components/ReownTab'
import './App.css'

type TabType = 'cdp' | 'thirdweb' | 'others'
type OthersSubTab = 'dynamic' | 'privySDK' | 'privy' | 'reown'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('cdp')
  const [othersSubTab, setOthersSubTab] = useState<OthersSubTab>('dynamic')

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
          <CDPReactProvider config={cdpConfig}>
            <QueryClientProvider client={queryClient}>
              <CDPTab />
            </QueryClientProvider>
          </CDPReactProvider>
        ) : activeTab === 'thirdweb' ? (
          <ThirdwebTab />
        ) : (
          <div>
            <div className="tabs" style={{ marginBottom: '20px' }}>
              <button
                className={`tab ${othersSubTab === 'dynamic' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('dynamic')}
              >
                Dynamic
              </button>
              <button
                className={`tab ${othersSubTab === 'privySDK' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('privySDK')}
              >
                Privy SDK
              </button>
              <button
                className={`tab ${othersSubTab === 'privy' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('privy')}
              >
                Privy
              </button>
              <button
                className={`tab ${othersSubTab === 'reown' ? 'active' : ''}`}
                onClick={() => setOthersSubTab('reown')}
              >
                Reown
              </button>
            </div>
            
            {othersSubTab === 'dynamic' ? (
              <DynamicTab />
            ) : othersSubTab === 'privySDK' ? (
              <PrivySDKTab />
            ) : othersSubTab === 'privy' ? (
              <PrivyTab />
            ) : (
              <ReownTab />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
