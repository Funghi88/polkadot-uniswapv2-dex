# Polkadot Uniswap V2 DEX (Cafè DEX)

A decentralized exchange (DEX) based on Uniswap V2, built for **Polkadot Hub TestNet**. Create pools, add/remove liquidity, and swap tokens with MetaMask.

## Features

- **Create liquidity pools** for any ERC20 token pair
- **Add / remove liquidity** with slippage and deadline settings
- **Swap tokens** with live quotes and price impact
- **View all pools** with reserves and pool price
- **MetaMask** integration; supports Polkadot Hub TestNet and local Hardhat

## Network (Polkadot Hub TestNet)

| Setting   | Value |
|----------|--------|
| Chain ID | 420420417 |
| RPC      | https://eth-rpc-testnet.polkadot.io/ |
| Symbol   | PAS |
| Explorer | [Blockscout](https://blockscout-testnet.polkadot.io/) · [Routescan](https://polkadot.testnet.routescan.io/) |
| Faucet   | https://faucet.polkadot.io/ |

---

## Quick start

### 1. Prerequisites

- **Node.js** v18+
- **MetaMask** (or compatible wallet)
- **PAS** for gas: get test tokens from the [Polkadot Faucet](https://faucet.polkadot.io/) (select Polkadot Hub TestNet)

### 2. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/polkadot-uniswapv2-dex.git
cd polkadot-uniswapv2-dex
npm install
cd frontend && npm install && cd ..
```

### 3. Environment (keep private)

```bash
cp .env.example .env
```

Edit `.env` and set your wallet private key (for deploying contracts only):

```
PRIVATE_KEY=your_private_key_here
```

**Do not commit `.env` or share your private key.** The repo already ignores `.env`.

### 4. Compile and test

```bash
npm run compile
npm run test
```

### 5. Deploy contracts

**To Polkadot Hub TestNet:**

```bash
npm run deploy:testnet
```

This deploys Factory, Router, and two test ERC20 tokens, then creates the first pair.  
A `deployment-addresses.json` file is written in the **project root**.

**To local Hardhat** (optional):

```bash
# Terminal 1
npm run node

# Terminal 2
npm run deploy:local
```

### 6. Wire addresses into the frontend

Copy the deployment file into the frontend so the app can find your contracts:

```bash
cp deployment-addresses.json frontend/public/
```

If you haven’t deployed yet, you can copy the example structure (empty addresses):

```bash
cp frontend/public/deployment-addresses.example.json frontend/public/deployment-addresses.json
```

Then deploy (step 5) and overwrite `frontend/public/deployment-addresses.json` with the generated file from the project root.

### 7. Run the frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:5173, connect MetaMask to **Polkadot Hub TestNet** (or Hardhat Local if you used local deploy), and use the DEX.

---

## Usage

1. **Connect wallet** – MetaMask will prompt to add Polkadot Hub TestNet if needed.
2. **Contract addresses** – If you copied `deployment-addresses.json` into `frontend/public/`, the UI will load Factory, Router, and Token A/B for the current network.
3. **Create pool** – Use the deployed token addresses and click “Create Pool.”
4. **Add liquidity** – Enter amounts for Token A and B; use “Max” or “Use suggested” when available.
5. **Swap** – Enter amount, choose Token In/Out, then “Swap Tokens.”
6. **Remove liquidity** – Enter LP amount or use the 25/50/75/100% buttons.

---

## Project structure

```
polkadot-uniswapv2-dex/
├── contracts/           # Solidity: ERC20, UniswapV2Factory, UniswapV2Pair, UniswapV2Router02
├── scripts/
│   └── deploy.js       # Deploys Factory, Router, Token A/B, creates first pair
├── test/
│   └── UniswapV2.test.js
├── frontend/           # React + Vite app
│   ├── public/
│   │   └── deployment-addresses.example.json   # Example; replace with real after deploy
│   └── src/
├── hardhat.config.js
├── package.json
├── .env.example        # Copy to .env and add PRIVATE_KEY (never commit .env)
└── README.md
```

---

## Scripts

| Command | Description |
|--------|-------------|
| `npm run compile` | Compile contracts |
| `npm run test` | Run contract tests |
| `npm run node` | Start local Hardhat node |
| `npm run deploy:local` | Deploy to local node |
| `npm run deploy:testnet` | Deploy to Polkadot Hub TestNet |

Frontend:

| Command | Description |
|--------|-------------|
| `npm run dev` | Start dev server (Vite) |
| `npm run build` | Production build |

---

## Optional docs

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** – Detailed deployment and verification steps.
- **[NETWORK_SETUP.md](./NETWORK_SETUP.md)** – Proxy/network issues (e.g. compiler download).

---

## Security

- **Never commit `.env`** or any file containing `PRIVATE_KEY`.
- **Never share your private key** or commit it to GitHub.
- Use this repo only with **testnets** or **local** chains; use a dedicated wallet for deployment.

---

## Resources

- [Polkadot Developer Docs](https://docs.polkadot.com/)
- [Uniswap V2](https://docs.uniswap.org/contracts/v2/overview)
- [Viem](https://viem.sh/)

## License

MIT
