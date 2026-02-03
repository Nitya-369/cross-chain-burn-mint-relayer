const relayerService = require('./services/RelayerService');
const logger = require('./utils/logger');
const config = require('../config');

async function main() {
    try {
        logger.info("-----------------------------------------");
        logger.info("   Cross-Chain Burn-and-Mint Relayer");
        logger.info("-----------------------------------------");
        logger.info(`Environment: Source=${config.sourceAddr} | Dest=${config.destAddr}`);

        relayerService.start();

        // Keep process alive
        process.on('SIGINT', () => {
            logger.info('Shutting down...');
            process.exit();
        });

    } catch (err) {
        logger.error(`Fatal Startup Error: ${err.message}`);
        process.exit(1);
    }
}

main();
