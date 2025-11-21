import { createConfig } from 'wagmi'
import { baseSepolia } from 'wagmi/chains'
import { http } from 'viem'

// Privy Configuration
export const privyAppId = 'cmedjoj0v00a9kz0blz8iytkz' // Same as extension

// Wagmi configuration for Privy
export const privyWagmiConfig = createConfig({
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http(),
  },
})

// Cookie configuration for sharing auth state with extension
export const AUTH_COOKIE_NAME = 'privy-auth-token'
export const COOKIE_DOMAIN = 'localhost' // Update for production
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days
