const fs = require('fs');
const path = require('path');
const config = require('../../config');
const logger = require('./logger');

class NonceManager {
    constructor() {
        this.filePath = path.resolve(__dirname, '../../', config.nonceFile);
        this.nonces = new Set();
        this.load();
    }

    load() {
        try {
            if (!fs.existsSync(this.filePath)) {
                fs.writeFileSync(this.filePath, JSON.stringify([]));
                this.nonces = new Set();
            } else {
                const data = fs.readFileSync(this.filePath, 'utf8');
                this.nonces = new Set(JSON.parse(data));
            }
        } catch (err) {
            logger.error(`Failed to load nonces: ${err.message}`);
            this.nonces = new Set();
        }
    }

    has(nonce) {
        return this.nonces.has(nonce.toString());
    }

    add(nonce) {
        try {
            this.nonces.add(nonce.toString());
            fs.writeFileSync(this.filePath, JSON.stringify([...this.nonces], null, 2));
            logger.info(`Nonce ${nonce} saved.`);
        } catch (err) {
            logger.error(`Failed to save nonce ${nonce}: ${err.message}`);
        }
    }
}

module.exports = new NonceManager();
