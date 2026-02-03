require('dotenv').config();

const requiredEnv = [
    'ETH_RPC',
    'DEST_RPC',
    'PRIVATE_KEY',
    'SOURCE_ADDR',
    'DEST_ADDR'
];

// Validate config
const missing = requiredEnv.filter(key => !process.env[key]);
if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

module.exports = {
    ethRpc: process.env.ETH_RPC,
    destRpc: process.env.DEST_RPC,
    privateKey: process.env.PRIVATE_KEY,
    sourceAddr: process.env.SOURCE_ADDR,
    destAddr: process.env.DEST_ADDR,
    requiredConfirmations: process.env.REQUIRED_CONFIRMATIONS || 3,
    nonceFile: process.env.NONCE_FILE || 'processed_nonces.json'
};
