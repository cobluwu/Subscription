# SubZero — Midnight Subscription DApp

> **Privacy-preserving subscription management on the Midnight Network. Subscribe, renew, and prove your subscription without revealing your identity.**

---

## Contract Address

> [!IMPORTANT]
> After deploying the Compact contract, replace the placeholder below with the actual contract address.

| Network | Contract Address |
|---------|------------------|
| Preprod | `<YOUR_DEPLOYED_CONTRACT_ADDRESS>` |

Or in your `.env` files:

```env
CONTRACT_ADDRESS=<YOUR_DEPLOYED_CONTRACT_ADDRESS>
VITE_CONTRACT_ADDRESS=<YOUR_DEPLOYED_CONTRACT_ADDRESS>
```

---

## What This Project Does

SubZero is a full-stack decentralized application (DApp) built on the **Midnight Network** that allows users to manage subscriptions with complete privacy.

Traditional subscriptions require you to share your identity, payment details, and usage data with service providers. SubZero changes this:

- You subscribe by generating a **zero-knowledge proof** — the blockchain only sees a cryptographic commitment, not your identity.
- Your **subscriber secret key** never leaves your device.
- **Anyone can verify** that a subscription is active without knowing *who* holds it.
- Three tiers available: **Basic**, **Pro**, and **Enterprise** — each with different pricing and features.

---

## Features

- 🔐 **Zero-Knowledge Subscriptions** — subscribe anonymously using ZK proofs
- 🌙 **Midnight Network** — built on the only blockchain with native data protection
- 💎 **Three Tiers** — Basic (100 tDUST/day), Pro (250 tDUST/day), Enterprise (500 tDUST/day)
- 🔄 **Renew & Cancel** — full lifecycle management with privacy preserved
- ⬆️ **Tier Upgrades** — upgrade your plan at any time
- 🔗 **Lace Wallet Integration** — connects to the Midnight Lace browser extension
- 📊 **Public Dashboard** — total subscriber count is public; identities are not
- ⚡ **CLI** — command-line interface for power users and deployments

---

## Privacy Model

| Data | Visibility |
|------|-----------|
| Subscription active/inactive status | ✅ Public (per commitment) |
| Subscription expiry date | ✅ Public (per commitment) |
| Subscription tier | ✅ Public (per commitment) |
| Total subscriber count | ✅ Public |
| Subscriber identity / wallet address | 🔒 **Private — never on-chain** |
| Payment details / nonce | 🔒 **Private — never on-chain** |
| Secret key | 🔒 **Private — never leaves your device** |

**What users prove without revealing:**
- That they own the secret key corresponding to an active subscription commitment
- The subscription is valid and not expired
- They are entitled to the tier's features

This is achieved using **zero-knowledge circuits** compiled by the Compact compiler. The on-chain proof verifies the claim without any private data touching the network.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Compact (Midnight Network) |
| ZK Proofs | Compact circuits + local proof server |
| Contract Runtime | `@midnight-ntwrk/compact-runtime` |
| Contract SDK | `@midnight-ntwrk/midnight-js-contracts` |
| Network | `@midnight-ntwrk/midnight-js-types` |
| Wallet | Midnight Lace (browser extension) |
| Frontend | React 18 + Vite + TypeScript |
| CSS | Vanilla CSS (glassmorphism dark mode) |
| CLI | Node.js + Commander.js |
| Proof Server | Docker (`midnightnetwork/proof-server`) |
| Logging | Pino |

---

## Folder Structure

```
subscription-dapp/
├── contract/                   ← Compact smart contract
│   ├── src/
│   │   ├── subscription.compact  ← Main contract
│   │   └── managed/              ← Generated after compile (gitignored)
│   ├── package.json
│   └── tsconfig.json
│
├── api/                        ← Shared TypeScript API layer
│   ├── src/
│   │   └── index.ts            ← SubscriptionAPI class + provider builders
│   ├── package.json
│   └── tsconfig.json
│
├── subscription-cli/           ← CLI (deploy, subscribe, renew, cancel)
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── subscription-ui/            ← React + Vite frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── config/
│   │   │   └── contract.ts     ← CONTRACT_ADDRESS placeholder lives here
│   │   ├── contexts/
│   │   │   ├── WalletContext.tsx
│   │   │   └── ContractContext.tsx
│   │   ├── App.tsx             ← Main UI (Navbar, Hero, Tiers, Actions)
│   │   ├── App.css
│   │   ├── index.css           ← Design system tokens + global styles
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── .env.example                ← Environment variable template
├── .gitignore
├── package.json                ← npm workspace root
└── README.md
```

---

## Prerequisites

Before running locally, ensure you have:

1. **Node.js v22+** — [nodejs.org](https://nodejs.org)
2. **npm v10+** — bundled with Node.js
3. **Docker** — [docker.com](https://docker.com) — required for the proof server
4. **Compact compiler** — see [Toolchain Installation](#toolchain-installation) below
5. **Midnight Lace Wallet** browser extension installed

### Toolchain Installation

The Compact compiler is distributed as a standalone binary (not via npm).

**Linux / macOS:**
```bash
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
source ~/.bashrc   # or ~/.zshrc
compact update
compact --version
```

**Windows:**
Download the installer from the [Compact GitHub Releases](https://github.com/midnightntwrk/compact/releases/latest) and run it, then:
```powershell
compact update
compact --version
```

---

## Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd subscription-dapp

# 2. Install root dependencies
npm install

# 3. Install API dependencies
cd api && npm install && cd ..

# 4. Install contract dependencies
cd contract && npm install && cd ..

# 5. Install CLI dependencies
cd subscription-cli && npm install && cd ..

# 6. Install UI dependencies
cd subscription-ui && npm install && cd ..
```

---

## Compile

Compile the Compact contract (requires `compact` binary installed):

```bash
npm run compact
```

This runs `compact compile --output-dir src/managed src/subscription.compact` inside the `contract/` workspace, generating the TypeScript API and cryptographic keys in `contract/src/managed/`.

---

## Build

Build all packages:

```bash
npm run build
```

Or build individually:

```bash
npm run build:api     # Build API layer
npm run build:cli     # Build CLI
npm run build:ui      # Build React frontend
```

---

## Development

Run the proof server (Docker required):

```bash
docker pull midnightnetwork/proof-server
docker run -p 6300:6300 midnightnetwork/proof-server
```

Start the frontend dev server:

```bash
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000).

---

## Manual Deployment

> [!IMPORTANT]
> Deployment is **intentionally skipped** in this build. The contract must be deployed manually after the build is complete.

**Step 1: Run the proof server**
```bash
docker run -p 6300:6300 midnightnetwork/proof-server
```

**Step 2: Configure your wallet in `.env`**
```bash
cp .env.example .env
# Fill in your wallet credentials and network settings
```

**Step 3: Deploy the contract**
```bash
NODE_OPTIONS="--max-old-space-size=12288" npm run deploy -- --network preprod
```

Or using the CLI directly:
```bash
cd subscription-cli
node dist/index.js deploy --network preprod
```

> [!NOTE]
> The deployment will output a contract address. **Copy it** — you'll need it in the next step.

---

## After Deployment

> [!IMPORTANT]
> After deploying the contract, the **only remaining manual steps** are:

1. ✅ **Deploy the Compact contract** (see above)
2. ✅ **Copy the deployed contract address**
3. ✅ **Replace every occurrence of `<YOUR_DEPLOYED_CONTRACT_ADDRESS>`** in:

| File | Location |
|------|----------|
| `README.md` | Contract Address table |
| `subscription-ui/src/config/contract.ts` | `CONTRACT_ADDRESS` constant |
| `api/src/index.ts` | `CONTRACT_ADDRESS` export |
| `subscription-cli/src/index.ts` | `CONTRACT_ADDRESS` import |
| `.env` | `CONTRACT_ADDRESS=` |
| `subscription-ui/.env.local` | `VITE_CONTRACT_ADDRESS=` |

**No additional coding is required.** The DApp is fully wired to the contract.

---

## Environment Variables

### Root `.env`

| Variable | Description | Default |
|----------|-------------|---------|
| `CONTRACT_ADDRESS` | Deployed contract address | `<YOUR_DEPLOYED_CONTRACT_ADDRESS>` |
| `NETWORK` | Network identifier | `TestNet` |
| `PROOF_SERVER_URL` | Local proof server URL | `http://localhost:6300` |
| `INDEXER_URL` | Midnight indexer GraphQL URL | testnet-02 endpoint |
| `INDEXER_WS_URL` | Indexer WebSocket URL | testnet-02 ws endpoint |
| `NODE_URL` | Midnight node RPC URL | testnet-02 RPC |
| `LOG_LEVEL` | Pino log level | `info` |

### Frontend `subscription-ui/.env.local`

All of the above prefixed with `VITE_`:

| Variable | Description |
|----------|-------------|
| `VITE_CONTRACT_ADDRESS` | Deployed contract address |
| `VITE_PROOF_SERVER_URL` | Proof server URL |
| `VITE_INDEXER_URL` | Indexer URL |
| `VITE_INDEXER_WS_URL` | Indexer WebSocket URL |
| `VITE_NODE_URL` | Node RPC URL |
| `VITE_NETWORK` | Network name |

---

## Screenshots

> [!NOTE]
> Add screenshots here after deployment and testing.

| Screen | Description |
|--------|-------------|
| ![Hero]() | Landing page with connect wallet prompt |
| ![Tiers]() | Subscription tier selection |
| ![Dashboard]() | Active subscription dashboard |
| ![Privacy Shield]() | Zero-knowledge proof generation |

---

## Initial Idea

> [!NOTE]
> Fill in your initial project idea and motivation here before submitting to Rise In.

_Describe your idea and what problem it solves..._

---

## Troubleshooting

### `compact: command not found`
Install the Compact toolchain:
```bash
# Linux/macOS
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
compact update
```

### `Midnight Lace Wallet not detected`
- Install the [Lace wallet](https://midnight.network/lace) browser extension
- Enable the Midnight network in Lace settings
- Reload the page and try connecting again

### Proof server not running
```bash
docker run -p 6300:6300 midnightnetwork/proof-server
```

### `npm install` fails with workspace errors
Make sure you're using Node.js v22+:
```bash
node --version  # should be v22.x.x
```

### Out of memory during deployment
```bash
NODE_OPTIONS="--max-old-space-size=12288" npm run deploy -- --network preprod
```

### Contract not found at address
- Verify the contract address is correct in your `.env` files
- Confirm the contract was deployed to the same network you're connecting to
- Check the indexer URL matches the network

---

## Git Commit Guide

For Rise In submission, make at least **5 meaningful commits**:

```bash
git commit -m "feat: add subscription.compact with ZK circuit"
git commit -m "feat: implement SubscriptionAPI and provider layer"
git commit -m "feat: build subscription-cli with deploy/subscribe/renew"
git commit -m "feat: create React frontend with glassmorphism UI"
git commit -m "feat: integrate Lace wallet and contract context"
git commit -m "docs: complete README with deployment instructions"
```

---

## License

MIT
