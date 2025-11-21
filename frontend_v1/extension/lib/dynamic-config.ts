import { createConfig } from 'wagmi'
import { baseSepolia } from 'viem/chains'
import { http } from 'viem'
import { QueryClient } from '@tanstack/react-query'

// Dynamic Labs Configuration
export const dynamicEnvironmentId = import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID

// Wagmi configuration for Dynamic
export const wagmiConfig = createConfig({
  chains: [baseSepolia],
  multiInjectedProviderDiscovery: false,
  transports: {
    [baseSepolia.id]: http(),
  },
})

// Query client for Dynamic/Wagmi
export const dynamicQueryClient = new QueryClient()
