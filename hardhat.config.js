require('@nomicfoundation/hardhat-toolbox')
require('@parity/hardhat-polkadot')
require('dotenv').config()

// Validate private key - must be a valid hex string of 64 characters (32 bytes)
function getValidPrivateKey() {
  const privateKey = process.env.PRIVATE_KEY
  if (!privateKey || privateKey === 'your_private_key_here') {
    return []
  }
  // Check if it's a valid hex string and has correct length (with or without 0x prefix)
  const cleanKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey
  if (cleanKey.length === 64 && /^[0-9a-fA-F]+$/.test(cleanKey)) {
    return [privateKey]
  }
  return []
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: '0.8.26',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    cache: './cache',
    artifacts: './artifacts',
  },

  // Compiler configuration for PolkaVM
  resolc: {
    compilerSource: 'npm',
    settings: {
      optimizer: {
        enabled: true,
        parameters: 'z',
        fallbackOz: true,
        runs: 200,
      },
      standardJson: true,
    },
  },

  networks: {
    // Local Hardhat node (for development)
    hardhat: {
      chainId: 31337,
      accounts: {
        mnemonic: 'test test test test test test test test test test test junk',
        count: 20,
        accountsBalance: '10000000000000000000000', // 10000 ETH
      },
    },
    // Local node deployment with PolkaVM
    localhost: {
      url: 'http://127.0.0.1:8545',
      chainId: 31337,
      accounts: getValidPrivateKey(),
    },
    localNode: {
      polkavm: true,
      url: 'http://127.0.0.1:8545',
    },

    // Polkadot Hub TestNet — EVM (REVM). Use LayerOps RPC (more reliable for deploy).
    // https://docs.polkadot.com/smart-contracts/connect/
    polkadotHubTestnet: {
      url: 'https://services.polkadothub-rpc.com/testnet/',
      chainId: 420420417,
      accounts: getValidPrivateKey(),
    },
  },
}
