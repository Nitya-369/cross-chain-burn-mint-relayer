// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DestToken {
    string public name = "DestToken";
    string public symbol = "DTKN";
    uint8 public decimals = 18;
    address public owner;

    mapping(address => uint256) public balanceOf;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can mint");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // Mint function to be called by the Relayer
    function mint(address to, uint256 amount, uint256 nonce) external onlyOwner {
        balanceOf[to] += amount;
    }
}
