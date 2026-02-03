const blockchainService = require('./BlockchainService');
const nonceManager = require('../utils/nonceManager');
const logger = require('../utils/logger');
const config = require('../../config');

class RelayerService {
    constructor() {
        this.sourceContract = blockchainService.getSourceContract();
        this.destContract = blockchainService.getDestContract();
        this.lastProcessedBlock = 0;
        this.isPolling = false;
    }

    async start() {
        logger.info(`Starting Relayer (Polling Mode)... Listening on ${config.sourceAddr}`);

        // Initialize lastProcessedBlock to current block to avoid parsing old history
        try {
            const currentBlock = await this.sourceContract.runner.provider.getBlockNumber();
            this.lastProcessedBlock = currentBlock;
            logger.info(`Initialized at block height: ${this.lastProcessedBlock}`);
        } catch (err) {
            logger.error(`Failed to get initial block number: ${err.message}`);
            // Fallback: try again in loop
        }

        this.isPolling = true;
        this.pollLoop();
    }

    async pollLoop() {
        while (this.isPolling) {
            try {
                await this.pollEvents();
            } catch (err) {
                logger.error(`Error in poll loop: ${err.message}`);
            }
            // Wait 10 seconds before next poll to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 10000));
        }
    }

    async pollEvents() {
        const currentBlock = await this.sourceContract.runner.provider.getBlockNumber();

        if (currentBlock <= this.lastProcessedBlock) {
            return; // No new blocks
        }

        // Fetch logs from (last + 1) to current
        const fromBlock = this.lastProcessedBlock + 1;
        // Limit range to prevent RPC errors (e.g. max 100 blocks)
        const toBlock = Math.min(currentBlock, fromBlock + 100);

        logger.info(`Polling blocks ${fromBlock} to ${toBlock}...`);

        try {
            const events = await this.sourceContract.queryFilter("TokensBurned", fromBlock, toBlock);

            for (const event of events) {
                await this.handleBurnEvent(event);
            }

            this.lastProcessedBlock = toBlock;

        } catch (err) {
            logger.error(`Failed to query filter: ${err.message}`);
        }
    }

    async handleBurnEvent(event) {
        // Parse args
        const { user, amount, nonce } = event.args;
        const nonceStr = nonce.toString();
        // In queryFilter, 'event' is the Log object itself
        const txHash = event.transactionHash;

        logger.info(`[EVENT DETECTED] Burn: User=${user}, Amount=${amount}, Nonce=${nonceStr}, Tx=${txHash}`);

        try {
            // 1. Wait for Confirmations (Check block depth)
            const eventBlock = event.blockNumber;
            const currentBlock = await this.sourceContract.runner.provider.getBlockNumber();

            if (currentBlock - eventBlock < config.requiredConfirmations) {
                logger.info(`Waiting for confirmations (Current: ${currentBlock}, Event: ${eventBlock}, Req: ${config.requiredConfirmations})...`);

                // Get transaction from the event log
                await event.getTransaction().then(tx => tx.wait(config.requiredConfirmations));
                logger.info("Transaction confirmed.");
            } else {
                logger.info("Transaction already confirmed by block depth.");
            }

            // 2. Idempotency Check
            if (nonceManager.has(nonceStr)) {
                logger.warn(`[SKIPPED] Nonce ${nonceStr} already processed.`);
                return;
            }

            // 3. Execute Mint
            await this.processMint(user, amount, nonceStr);

        } catch (err) {
            logger.error(`[ERROR] Processing event ${nonceStr}: ${err.message}`);
        }
    }

    async processMint(user, amount, nonceStr) {
        logger.info(`Minting ${amount} tokens to ${user} on destination...`);

        try {
            // Re-verify dest contract connection before sending
            const tx = await this.destContract.mint(user, amount, nonceStr);
            logger.info(`Mint Tx Sent: ${tx.hash}`);

            await tx.wait(1);
            logger.info(`[SUCCESS] Minted successfully (Nonce: ${nonceStr})`);

            // Save state
            nonceManager.add(nonceStr);
        } catch (err) {
            logger.error(`Failed to mint: ${err.message}`);
            // Don't throw here to keep the loop running for other events
        }
    }
}

module.exports = new RelayerService();
