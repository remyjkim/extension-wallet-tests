import { QueryClient } from '@tanstack/react-query'

// CDP Configuration
export const cdpConfig = {
  projectId: import.meta.env.VITE_CDP_PROJECT_ID,
  ethereum: {
    createOnLogin: 'eoa' as const // or 'smart' for smart accounts
  },
  appName: 'WXT Wallet Extension'
}

// Create query client
export const queryClient = new QueryClient()
