// Network configurations
export const LOCAL_NETWORK = {
  id: 31337,
  name: 'Hardhat Local',
  network: 'hardhat-local',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: { http: ['http://127.0.0.1:8545'] },
    public: { http: ['http://127.0.0.1:8545'] },
  },
  blockExplorers: { default: { name: 'Local', url: '#' } },
}

// Polkadot Hub TestNet — https://docs.polkadot.com/smart-contracts/connect/
export const POLKADOT_HUB_TESTNET = {
  id: 420420417,
  name: 'Polkadot Hub TestNet',
  network: 'polkadot-hub-testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'PAS',
    symbol: 'PAS',
  },
  rpcUrls: {
    default: {
      http: [
        'https://eth-rpc-testnet.polkadot.io/',
        'https://services.polkadothub-rpc.com/testnet/',
      ],
    },
    public: {
      http: [
        'https://eth-rpc-testnet.polkadot.io/',
        'https://services.polkadothub-rpc.com/testnet/',
      ],
    },
  },
  blockExplorers: {
    default: {
      name: 'Blockscout',
      url: 'https://blockscout-testnet.polkadot.io/',
    },
    routescan: {
      name: 'Routescan',
      url: 'https://polkadot.testnet.routescan.io/',
    },
  },
}

export function getNetwork(chainId) {
  if (chainId === LOCAL_NETWORK.id) {
    return LOCAL_NETWORK
  }
  return POLKADOT_HUB_TESTNET
}
