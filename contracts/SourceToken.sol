// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SourceToken {
    string public name = "SourceToken";
    string public symbol = "STKN";
    uint8 public decimals = 18;
    
    // Event to be monitored by the Relayer
    event TokensBurned(address indexed user, uint256 amount, uint256 nonce);

    // Basic mapping for balances
    mapping(address => uint256) public balanceOf;

    constructor() {
        // Mint initial supply to deployer for testing
        balanceOf[msg.sender] = 1000000 * 10**18;
    }

    // Burn function to trigger the cross-chain swap
    function burn(uint256 amount, uint256 nonce) external {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        
        emit TokensBurned(msg.sender, amount, nonce);
    }
}
