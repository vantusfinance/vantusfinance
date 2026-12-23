// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {VantusBaseToken} from "./VantusBaseToken.sol";
import {VantusTrancheVault} from "./VantusTrancheVault.sol";

/// @title VantusTrancheManager
/// @notice Coordinates Reserve Fund, Junior/Senior yield distribution, and 3-layer loss waterfall.
contract VantusTrancheManager is AccessControl {
    using SafeERC20 for IERC20;

    bytes32 public constant KEEPER_ROLE = keccak256("KEEPER_ROLE");

    uint256 public constant BPS = 10_000;

    VantusBaseToken public immutable baseToken;
    VantusTrancheVault public immutable seniorVault;
    VantusTrancheVault public immutable juniorVault;

    /// @notice Protocol-owned first-loss reserve buffer held in baseToken.
    uint256 public reserveBalance;

    /// @notice Share of gross yield routed to Reserve Fund (default 10% = 1000 bps).
    uint256 public reserveFeeBps = 1000;

    /// @notice Yield multiplier for Junior capital weight vs Senior (default 1.8x = 18000 bps).
    uint256 public juniorBoostBps = 18_000;

    event ReserveFunded(address indexed funder, uint256 amount);
    event YieldDistributed(uint256 toReserve, uint256 toSenior, uint256 toJunior);
    event LossAbsorbed(uint256 fromReserve, uint256 fromJunior, uint256 fromSenior);

    error ZeroAmount();
    error InvalidParams();

    constructor(
        address baseToken_,
        address seniorVault_,
        address juniorVault_,
        address admin_
    ) {
        baseToken = VantusBaseToken(baseToken_);
        seniorVault = VantusTrancheVault(seniorVault_);
        juniorVault = VantusTrancheVault(juniorVault_);

        _grantRole(DEFAULT_ADMIN_ROLE, admin_);
        _grantRole(KEEPER_ROLE, admin_);
    }

    /// @notice Fund protocol-owned Reserve Fund with base tokens.
    function fundReserve(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        IERC20(address(baseToken)).safeTransferFrom(msg.sender, address(this), amount);
        reserveBalance += amount;
        emit ReserveFunded(msg.sender, amount);
    }

    /// @notice Distribute realized strategy yield across Reserve, Senior, and Junior vaults.
    function distributeYield(uint256 totalYield) external onlyRole(KEEPER_ROLE) {
        if (totalYield == 0) revert ZeroAmount();

        uint256 toReserve = (totalYield * reserveFeeBps) / BPS;
        uint256 remaining = totalYield - toReserve;

        uint256 seniorTvl = seniorVault.totalAssets();
        uint256 juniorTvl = juniorVault.totalAssets();

        uint256 toSenior;
        uint256 toJunior;

        if (seniorTvl == 0 && juniorTvl == 0) {
            toReserve = totalYield;
        } else {
            uint256 weightedSenior = seniorTvl * BPS;
            uint256 weightedJunior = juniorTvl * juniorBoostBps;
            uint256 totalWeight = weightedSenior + weightedJunior;

            toSenior = (remaining * weightedSenior) / totalWeight;
            toJunior = remaining - toSenior;
        }

        if (toReserve > 0) {
            baseToken.mintYield(address(this), toReserve);
            reserveBalance += toReserve;
        }
        if (toSenior > 0) {
            baseToken.mintYield(address(seniorVault), toSenior);
        }
        if (toJunior > 0) {
            baseToken.mintYield(address(juniorVault), toJunior);
        }

        emit YieldDistributed(toReserve, toSenior, toJunior);
    }

    /// @notice Enforce 3-layer loss waterfall: 01 Reserve Fund -> 02 Junior -> 03 Senior.
    function reportLoss(uint256 lossAmount) external onlyRole(KEEPER_ROLE) {
        if (lossAmount == 0) revert ZeroAmount();

        uint256 remaining = lossAmount;
        uint256 fromReserve;
        uint256 fromJunior;
        uint256 fromSenior;

        // 01: Reserve Fund absorbs first
        if (reserveBalance > 0 && remaining > 0) {
            fromReserve = remaining > reserveBalance ? reserveBalance : remaining;
            reserveBalance -= fromReserve;
            baseToken.burnFromVault(address(this), fromReserve);
            remaining -= fromReserve;
        }

        // 02: Junior Tranche absorbs second
        if (remaining > 0) {
            uint256 juniorTvl = juniorVault.totalAssets();
            if (juniorTvl > 0) {
                fromJunior = remaining > juniorTvl ? juniorTvl : remaining;
                baseToken.burnFromVault(address(juniorVault), fromJunior);
                remaining -= fromJunior;
            }
        }

        // 03: Senior Tranche affected only if Reserve + Junior are exhausted
        if (remaining > 0) {
            uint256 seniorTvl = seniorVault.totalAssets();
            if (seniorTvl > 0) {
                fromSenior = remaining > seniorTvl ? seniorTvl : remaining;
                baseToken.burnFromVault(address(seniorVault), fromSenior);
                remaining -= fromSenior;
            }
        }

        emit LossAbsorbed(fromReserve, fromJunior, fromSenior);
    }

    function setParameters(uint256 reserveFeeBps_, uint256 juniorBoostBps_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (reserveFeeBps_ > 5000 || juniorBoostBps_ < BPS) revert InvalidParams();
        reserveFeeBps = reserveFeeBps_;
        juniorBoostBps = juniorBoostBps_;
    }
}
