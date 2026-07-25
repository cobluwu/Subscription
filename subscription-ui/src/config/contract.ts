/**
 * Contract configuration
 *
 * After deploying the Compact contract, replace the placeholder below
 * with the actual deployed contract address.
 *
 * Deployment command:
 *   NODE_OPTIONS="--max-old-space-size=12288" npm run deploy -- --network preprod
 */

/** @replace Replace with the actual deployed contract address after deployment */
export const CONTRACT_ADDRESS: string = '<YOUR_DEPLOYED_CONTRACT_ADDRESS>';

export const NETWORK_CONFIG = {
  proofServerUrl: import.meta.env.VITE_PROOF_SERVER_URL ?? 'http://localhost:6300',
  indexerUrl: import.meta.env.VITE_INDEXER_URL ?? 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
  indexerWsUrl: import.meta.env.VITE_INDEXER_WS_URL ?? 'wss://indexer.testnet-02.midnight.network/api/v1/graphql',
  nodeUrl: import.meta.env.VITE_NODE_URL ?? 'https://rpc.testnet-02.midnight.network',
  network: import.meta.env.VITE_NETWORK ?? 'TestNet',
} as const;

export const TIER_CONFIG = {
  0: {
    name: 'Basic',
    pricePerDay: 100n,
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    features: ['5 GB Storage', 'Email Support', 'Basic Analytics', '1 User'],
  },
  1: {
    name: 'Pro',
    pricePerDay: 250n,
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)',
    features: ['50 GB Storage', 'Priority Support', 'Advanced Analytics', '5 Users', 'API Access'],
  },
  2: {
    name: 'Enterprise',
    pricePerDay: 500n,
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    features: ['Unlimited Storage', '24/7 Support', 'Custom Analytics', 'Unlimited Users', 'API Access', 'SLA Guarantee'],
  },
} as const;
