const { ethers } = require('ethers');
const config = require('../../config');
const logger = require('../utils/logger');

class BlockchainService {
    constructor() {
        this.initialize();
    }

    initialize() {
        try {
            logger.info('Initializing Blockchain Service...');

            // Providers
            this.sourceProvider = new ethers.JsonRpcProvider(config.ethRpc);
            this.destProvider = new ethers.JsonRpcProvider(config.destRpc);

            // Wallet (Destination Relayer)
            this.destWallet = new ethers.Wallet(config.privateKey, this.destProvider);

            // ABIs
            this.sourceABI = ["event TokensBurned(address indexed user, uint256 amount, uint256 nonce)"];
            this.destABI = ["function mint(address to, uint256 amount, uint256 nonce) external"];

            // Contracts
            this.sourceContract = new ethers.Contract(config.sourceAddr, this.sourceABI, this.sourceProvider);
            this.destContract = new ethers.Contract(config.destAddr, this.destABI, this.destWallet);

            logger.info('Blockchain Service initialized successfully.');
        } catch (err) {
            logger.error(`Failed to initialize Blockchain Service: ${err.message}`);
            throw err;
        }
    }

    getSourceContract() {
        return this.sourceContract;
    }

    getDestContract() {
        return this.destContract;
    }
}

module.exports = new BlockchainService();
