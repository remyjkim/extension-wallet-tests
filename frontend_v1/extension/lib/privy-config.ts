import { createConfig } from 'wagmi'
import { baseSepolia } from 'wagmi/chains'
import { http } from 'viem'

// Privy Configuration
export const privyAppId = import.meta.env.VITE_PRIVY_APP_ID

// Wagmi configuration for Privy
export const privyWagmiConfig = createConfig({
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http(),
  },
})
