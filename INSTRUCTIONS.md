# Protocolzone Cross-Chain Relayer: Complete Setup Guide

This guide covers everything required to set up, deploy, and run the project from a fresh start.

## 1. Prerequisites
Before starting, ensure you have:
*   **Node.js** (v18 or higher) installed.
*   **A MetaMask Wallet** with:
    *   **Sepolia ETH** (Source Chain Gas) -> [Get Faucet](https://sepoliafaucet.com/)
    *   **Amoy MATIC** (Destination Chain Gas) -> [Get Faucet](https://faucet.polygon.technology/)
*   **Address Private Key**: You need the private key of the wallet holding these funds.

## 2. Initial Setup
1.  **Clone/Download** the project code.
2.  Open your terminal in the project folder.
3.  Install dependencies:
    ```bash
    npm install
    ```

## 3. Configuration
1.  Create a file named `.env` in the root directory.
2.  Copy the content below into it:

    ```ini
    # Source Chain Configuration (Sepolia)
    ETH_RPC=https://ethereum-sepolia-rpc.publicnode.com
    SOURCE_ADDR=0x24c8E724b70c9aFE106B9fBff61ed158F00433A2

    # Destination Chain Configuration (Polygon Amoy)
    DEST_RPC=https://rpc-amoy.polygon.technology
    DEST_ADDR=0x24c8E724b70c9aFE106B9fBff61ed158F00433A2

    # Relayer Wallet (REQUIRED)
    PRIVATE_KEY=your_private_key_without_0x_prefix
    
    # Optional
    REQUIRED_CONFIRMATIONS=3
    NONCE_FILE=processed_nonces.json
    ```
3.  **Action**: Replace `your_private_key...` with your actual wallet private key.

## 4. Deploy Contracts (The "Setup" Phase)
You need to deploy your own smart contracts to the testnets.

1.  Run the deployment script:
    ```bash
    npm run deploy
    ```
2.  Wait for the script to finish. It will look like this:
    ```text
    Deploying SourceToken...
    [SUCCESS] SourceToken: 0x123...
    Deploying DestToken...
    [SUCCESS] DestToken: 0x456...
    ```
3.  **Critical Action**: Copy the new addresses (`0x123...` and `0x456...`) and paste them into your `.env` file:
    *   `SOURCE_ADDR=0x123...`
    *   `DEST_ADDR=0x456...`

## 5. Start the Relayer (The "Run" Phase)
Now that everything is configured, start the automated bot.

1.  Run:
    ```bash
    npm start
    ```
2.  You should see: `[INFO]: Starting Relayer... Listening...`

## 6. Test it (Trigger a Swap)
To prove it works, you will manually trigger a "Burn" event, which the Relayer should detect.

1.  Open a **New Terminal** window (keep the Relayer running!).
2.  Run:
    ```bash
    npm run burn
    ```
3.  **Watch your Relayer terminal**. It will:
    *   Detect the event.
    *   Wait for 3 confirmations.
    *   Mint tokens on the destination chain.

**Congratulations! You have a working Cross-Chain Bridge.**
