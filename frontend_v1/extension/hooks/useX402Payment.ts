import { useState } from 'react'
import { useIsSignedIn, useEvmAddress } from '@coinbase/cdp-hooks'
import type { Address } from 'viem'

type Network = 'base' | 'base-sepolia'

interface PaymentRequirement {
  maxAmountRequired: string
  resource: string
  description: string
  payTo: Address
  asset: Address
  chainId: number
  scheme: string
  nonce: string
  deadline: string
}

interface X402Response {
  paymentRequirements: PaymentRequirement[]
}

interface PaymentPayload {
  scheme: string
  chainId: number
  asset: Address
  amount: string
  payTo: Address
  from: Address
  nonce: string
  deadline: string
  signature: string
}

const NETWORK_CHAIN_IDS = {
  'base': 8453,
  'base-sepolia': 84532
} as const

export function useX402Payment(network: Network = 'base-sepolia') {
  const { isSignedIn } = useIsSignedIn()
  const { evmAddress: address } = useEvmAddress()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const chainId = NETWORK_CHAIN_IDS[network]

  /**
   * Makes an x402-protected API request with automatic payment handling
   */
  const makeX402Request = async <T,>(
    url: string,
    options: RequestInit = {},
  ): Promise<T> => {
    if (!isSignedIn || !address) {
      throw new Error('User must be authenticated')
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Step 1: Make initial request
      const response = await fetch(url, options)

      // Step 2: Check if payment is required
      if (response.status === 402) {
        const paymentData: X402Response = await response.json()
        
        console.log('Payment required:', paymentData)

        // Step 3: Select payment requirement (use first one for simplicity)
        const requirement = paymentData.paymentRequirements[0]

        // Step 4: Create and sign payment payload
        const paymentPayload = await createPaymentPayload(requirement)

        // Step 5: Retry request with payment header
        const paidResponse = await fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'X-PAYMENT': JSON.stringify(paymentPayload),
          },
        })

        if (!paidResponse.ok) {
          throw new Error(`Payment verification failed: ${paidResponse.status}`)
        }

        return await paidResponse.json()
      }

      // No payment required, return data
      if (response.ok) {
        return await response.json()
      }

      throw new Error(`Request failed: ${response.status}`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }

  /**
   * Creates a signed payment payload for x402
   */
  const createPaymentPayload = async (
    requirement: PaymentRequirement,
  ): Promise<PaymentPayload> => {
    if (!address) {
      throw new Error('No EVM account available')
    }

    const userAddress = address as Address

    // EIP-712 domain for the payment signature
    // Use the selected network's chainId, but allow the requirement to override if specified
    const domain = {
      name: 'x402',
      version: '1',
      chainId: requirement.chainId || chainId,
      verifyingContract: requirement.asset,
    }

    // EIP-712 types for TransferWithAuthorization (ERC-3009)
    const types = {
      TransferWithAuthorization: [
        { name: 'from', type: 'address' },
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'validAfter', type: 'uint256' },
        { name: 'validBefore', type: 'uint256' },
        { name: 'nonce', type: 'bytes32' },
      ],
    }

    // Message to sign
    const message = {
      from: userAddress,
      to: requirement.payTo,
      value: BigInt(requirement.maxAmountRequired),
      validAfter: 0,
      validBefore: BigInt(requirement.deadline),
      nonce: requirement.nonce,
    }

    // Sign the message using the embedded wallet
    const signature = await signMessage(domain, types, message)

    return {
      scheme: requirement.scheme,
      chainId: requirement.chainId,
      asset: requirement.asset,
      amount: requirement.maxAmountRequired,
      payTo: requirement.payTo,
      from: userAddress,
      nonce: requirement.nonce,
      deadline: requirement.deadline,
      signature,
    }
  }

  /**
   * Sign EIP-712 message using window.ethereum provider
   */
  const signMessage = async (
    domain: any,
    types: any,
    message: any,
  ): Promise<string> => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const provider = (window as any).ethereum
      const accounts = await provider.request({ method: 'eth_accounts' })
      
      const signature = await provider.request({
        method: 'eth_signTypedData_v4',
        params: [accounts[0], JSON.stringify({ domain, types, message })],
      })
      
      return signature
    }

    throw new Error('No signing method available')
  }

  return {
    makeX402Request,
    isProcessing,
    error,
  }
}
