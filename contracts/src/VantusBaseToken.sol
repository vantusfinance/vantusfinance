// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title VantusBaseToken
/// @notice 1:1 asset-backed base token (vtUSD, vtETH, vtBTC) with cooldown redemptions on Ink.
contract VantusBaseToken is ERC20, AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant CUSTODIAN_ROLE = keccak256("CUSTODIAN_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant MANAGER_ROLE = keccak256("MANAGER_ROLE");

    IERC20 public immutable underlying;
    uint8 private immutable _decimals;

    uint256 public cooldownDuration;
    uint256 public nextRequestId;

    struct RedeemRequest {
        address owner;
        uint256 amount;
        uint256 unlockTime;
        bool claimed;
    }

    mapping(uint256 => RedeemRequest) public redeemRequests;

    event Minted(address indexed caller, address indexed receiver, uint256 amount);
    event RedeemRequested(uint256 indexed requestId, address indexed owner, uint256 amount, uint256 unlockTime);
    event RedeemClaimed(uint256 indexed requestId, address indexed owner, uint256 amount);
    event CooldownUpdated(uint256 newDuration);
    event StrategyAllocated(address indexed strategy, uint256 amount);

    error ZeroAmount();
    error NotRequestOwner();
    error AlreadyClaimed();
    error CooldownNotElapsed();
    error CooldownTooLong();

    constructor(
        string memory name_,
        string memory symbol_,
        address underlying_,
        uint256 cooldownDuration_,
        address admin_
    ) ERC20(name_, symbol_) {
        underlying = IERC20(underlying_);
        _decimals = IERC20Metadata(underlying_).decimals();
        cooldownDuration = cooldownDuration_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin_);
        _grantRole(CUSTODIAN_ROLE, admin_);
        _grantRole(PAUSER_ROLE, admin_);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    /// @notice Deposit underlying 1:1 to mint base token.
    function mint(uint256 amount, address receiver) external whenNotPaused nonReentrant returns (uint256) {
        if (amount == 0) revert ZeroAmount();
        underlying.safeTransferFrom(msg.sender, address(this), amount);
        _mint(receiver, amount);
        emit Minted(msg.sender, receiver, amount);
        return amount;
    }

    /// @notice Burn base token and enter redemption cooldown queue.
    function requestRedeem(uint256 amount) external whenNotPaused nonReentrant returns (uint256 requestId) {
        if (amount == 0) revert ZeroAmount();
        _burn(msg.sender, amount);

        requestId = nextRequestId++;
        uint256 unlockTime = block.timestamp + cooldownDuration;
        redeemRequests[requestId] = RedeemRequest({
            owner: msg.sender,
            amount: amount,
            unlockTime: unlockTime,
            claimed: false
        });

        emit RedeemRequested(requestId, msg.sender, amount, unlockTime);
    }

    /// @notice Claim underlying after cooldown has elapsed.
    function claimRedeem(uint256 requestId) external nonReentrant {
        RedeemRequest storage req = redeemRequests[requestId];
        if (req.owner != msg.sender) revert NotRequestOwner();
        if (req.claimed) revert AlreadyClaimed();
        if (block.timestamp < req.unlockTime) revert CooldownNotElapsed();

        req.claimed = true;
        underlying.safeTransfer(msg.sender, req.amount);
        emit RedeemClaimed(requestId, msg.sender, req.amount);
    }

    /// @notice Burn base tokens from a tranche vault when absorbing a strategy loss.
    function burnFromVault(address vault, uint256 amount) external onlyRole(MANAGER_ROLE) {
        _burn(vault, amount);
    }

    /// @notice Mint base tokens backed by realized strategy yield returned to custodian.
    function mintYield(address to, uint256 amount) external onlyRole(MANAGER_ROLE) {
        _mint(to, amount);
    }

    /// @notice Allocate idle underlying to whitelisted custody/strategy wallet.
    function allocateToStrategy(address strategy, uint256 amount) external onlyRole(CUSTODIAN_ROLE) {
        underlying.safeTransfer(strategy, amount);
        emit StrategyAllocated(strategy, amount);
    }

    function setCooldownDuration(uint256 newDuration) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (newDuration > 14 days) revert CooldownTooLong();
        cooldownDuration = newDuration;
        emit CooldownUpdated(newDuration);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}
