# Professional Cross-Chain Swap Relayer

An automated "Burn-and-Mint" bridge relayer built with Node.js and Ethers.js. This service monitors token burn events on a source blockchain (Ethereum Sepolia) and triggers corresponding mint actions on a destination blockchain (Polygon Amoy).

## 🚀 Key Features

- **Automated Monitoring**: Leverages real-time polling to detect cross-chain bridge requests.
- **Transaction Finality**: Ensures 3+ block confirmations before execution to prevent chain re-org issues.
- **Idempotency**: Persistent nonce-based tracking to prevent duplicate minting/double-spending.
- **Professional Logging**: Structured, color-coded logging using Winston.
- **Modular Architecture**: Service-oriented design for high maintainability.

## 🛠 Tech Stack & Versions

- **Runtime**: Node.js `v22.14.0` (Recommended: v18+)
- **Library**: Ethers.js `v6.16.0`
- **Language**: JavaScript (CommonJS)
- **Deployment**: Solidity `0.8.20+`

## 📁 Project Structure

```text
├── config/             # Environment & Configuration manager
├── contracts/          # Solidity Bridge Contracts (Source & Dest)
├── scripts/            # Deployment & Manual Trigger scripts
├── src/
│   ├── services/       # Core Logic (Blockchain & Relayer Services)
│   ├── utils/          # Utilities (Logger, Nonce Management)
│   └── index.js        # Application Entry Point
├── processed_nonces.json # Persistent state for idempotency
├── INSTRUCTIONS.md     # Detailed Step-by-Step Setup Guide
└── .env                # Environment Variables (Secrets)
```

## 🚥 Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file (see `.env.example`) and add your `PRIVATE_KEY`.

3. **Deploy Contracts**:
   ```bash
   npm run deploy
   ```

4. **Start Relayer**:
   ```bash
   npm start
   ```

5. **Test Bridge**:
   ```bash
   npm run burn
   ```

## 🔒 Security & Reliability

- **Polling Strategy**: Uses a manual polling loop (`queryFilter`) to ensure compatibility with public RPC nodes that often restrict persistent filters.
- **Graceful Shutdown**: Handles process termination signals (SIGINT, SIGTERM) to ensure logs are closed correctly.
- **Input Validation**: Centralized configuration management ensures all required variables are present before startup.

## 📄 License
MIT
