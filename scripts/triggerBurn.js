const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { ethers } = require('ethers');

async function main() {
    if (!process.env.ETH_RPC || !process.env.PRIVATE_KEY || !process.env.SOURCE_ADDR) {
        console.error("Missing config in .env");
        process.exit(1);
    }

    const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    const abi = ["function burn(uint256 amount, uint256 nonce) external"];
    const contract = new ethers.Contract(process.env.SOURCE_ADDR, abi, wallet);

    const amount = ethers.parseEther("10");
    const nonce = Date.now();

    try {
        console.log(`Burning 10 tokens (Nonce: ${nonce})...`);
        const tx = await contract.burn(amount, nonce);
        console.log(`Tx Sent: ${tx.hash}`);
        await tx.wait(1);
        console.log("Burn Confirmed.");
    } catch (err) {
        console.error("Error:", err);
    }
}

main();
