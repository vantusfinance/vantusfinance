// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title MockTestnetToken
/// @notice Open faucet ERC20 for Ink Sepolia testing (e.g. tWETH 18d, tkBTC 8d).
contract MockTestnetToken is ERC20 {
    uint8 private immutable _decimals;
    uint256 public immutable faucetAmount;

    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 faucetAmount_,
        uint256 initialSupply_
    ) ERC20(name_, symbol_) {
        _decimals = decimals_;
        faucetAmount = faucetAmount_;
        _mint(msg.sender, initialSupply_);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    /// @notice Anyone on Ink Sepolia can claim free testnet tokens for trying Vantus vaults.
    function faucet() external {
        _mint(msg.sender, faucetAmount);
    }
}
