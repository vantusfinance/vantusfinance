// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Open faucet test USDC for Ink Sepolia (Chain ID 763373).
contract MockTestnetUSDC is ERC20 {
    uint256 public constant FAUCET_AMOUNT = 10_000 * 1e6;

    constructor() ERC20("Vantus Test USDC", "tUSDC") {
        _mint(msg.sender, 1_000_000 * 1e6);
    }

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function faucet() external {
        _mint(msg.sender, FAUCET_AMOUNT);
    }
}
