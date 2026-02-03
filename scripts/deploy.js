const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { ethers } = require('ethers');
const fs = require('fs');
const solc = require('solc');

async function compileContract(filename, contractName) {
    // Navigate up one level to root, then to contracts
    const contractPath = path.resolve(__dirname, '../contracts', filename);
    const source = fs.readFileSync(contractPath, 'utf8');

    const input = {
        language: 'Solidity',
        sources: {
            [filename]: {
                content: source,
            },
        },
        settings: {
            outputSelection: {
                '*': {
                    '*': ['*'],
                },
            },
        },
    };

    console.log(`Compiling ${filename}...`);
    const output = JSON.parse(solc.compile(JSON.stringify(input)));

    if (output.errors) {
        output.errors.forEach((err) => {
            console.error(err.formattedMessage);
        });
        if (output.errors.some(err => err.severity === 'error')) {
            throw new Error('Compilation failed');
        }
    }

    const contract = output.contracts[filename][contractName];
    return {
        abi: contract.abi,
        bytecode: contract.evm.bytecode.object,
    };
}

async function deploy() {
    if (!process.env.PRIVATE_KEY) {
        console.error("Missing PRIVATE_KEY in .env");
        process.exit(1);
    }

    const sourceProvider = new ethers.JsonRpcProvider(process.env.ETH_RPC);
    const destProvider = new ethers.JsonRpcProvider(process.env.DEST_RPC);
    const sourceWallet = new ethers.Wallet(process.env.PRIVATE_KEY, sourceProvider);
    const destWallet = new ethers.Wallet(process.env.PRIVATE_KEY, destProvider);

    console.log(`Deploying from: ${sourceWallet.address}`);

    try {
        // Deploy Source
        const sourceData = await compileContract('SourceToken.sol', 'SourceToken');
        const sourceFactory = new ethers.ContractFactory(sourceData.abi, sourceData.bytecode, sourceWallet);
        console.log("Deploying SourceToken...");
        const sourceContract = await sourceFactory.deploy();
        await sourceContract.waitForDeployment();
        console.log(`[SUCCESS] SourceToken: ${await sourceContract.getAddress()}`);

        // Deploy Dest
        const destData = await compileContract('DestToken.sol', 'DestToken');
        const destFactory = new ethers.ContractFactory(destData.abi, destData.bytecode, destWallet);
        console.log("Deploying DestToken...");
        const destContract = await destFactory.deploy();
        await destContract.waitForDeployment();
        console.log(`[SUCCESS] DestToken: ${await destContract.getAddress()}`);

    } catch (err) {
        console.error("Deployment failed:", err);
    }
}

deploy();
