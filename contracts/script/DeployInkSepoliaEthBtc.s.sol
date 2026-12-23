// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {MockTestnetToken} from "../src/MockTestnetToken.sol";
import {VantusBaseToken} from "../src/VantusBaseToken.sol";
import {VantusTrancheVault} from "../src/VantusTrancheVault.sol";
import {VantusTrancheManager} from "../src/VantusTrancheManager.sol";

/// @notice Deploy Vantus vtETH and vtBTC testnet suites (faucets + base + Core + Boost + Manager) on Ink Sepolia (763373).
contract DeployInkSepoliaEthBtc is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address admin = vm.addr(deployerKey);
        uint256 cooldown = vm.envOr("COOLDOWN_SECONDS", uint256(60));

        vm.startBroadcast(deployerKey);

        // --- vtETH Suite (18 decimals, 5 tWETH per faucet claim) ---
        MockTestnetToken tWETH = new MockTestnetToken(
            "Vantus Test WETH",
            "tWETH",
            18,
            5 * 1e18,
            1_000 * 1e18
        );
        VantusBaseToken vtETH = new VantusBaseToken(
            "Vantus ETH",
            "vtETH",
            address(tWETH),
            cooldown,
            admin
        );
        VantusTrancheVault svtETH = new VantusTrancheVault(
            IERC20(address(vtETH)),
            "Vantus Core ETH",
            "svtETH",
            false,
            admin
        );
        VantusTrancheVault vtETHx = new VantusTrancheVault(
            IERC20(address(vtETH)),
            "Vantus Boost ETH",
            "vtETHx",
            true,
            admin
        );
        VantusTrancheManager ethManager = new VantusTrancheManager(
            address(vtETH),
            address(svtETH),
            address(vtETHx),
            admin
        );
        vtETH.grantRole(vtETH.MANAGER_ROLE(), address(ethManager));

        // --- vtBTC Suite (8 decimals, 0.25 tkBTC per faucet claim) ---
        MockTestnetToken tkBTC = new MockTestnetToken(
            "Vantus Test kBTC",
            "tkBTC",
            8,
            25_000_000, // 0.25 tkBTC
            100 * 1e8
        );
        VantusBaseToken vtBTC = new VantusBaseToken(
            "Vantus BTC",
            "vtBTC",
            address(tkBTC),
            cooldown,
            admin
        );
        VantusTrancheVault svtBTC = new VantusTrancheVault(
            IERC20(address(vtBTC)),
            "Vantus Core BTC",
            "svtBTC",
            false,
            admin
        );
        VantusTrancheVault vtBTCx = new VantusTrancheVault(
            IERC20(address(vtBTC)),
            "Vantus Boost BTC",
            "vtBTCx",
            true,
            admin
        );
        VantusTrancheManager btcManager = new VantusTrancheManager(
            address(vtBTC),
            address(svtBTC),
            address(vtBTCx),
            admin
        );
        vtBTC.grantRole(vtBTC.MANAGER_ROLE(), address(btcManager));

        vm.stopBroadcast();

        console2.log("=== vtETH Suite ===");
        console2.log("tWETH (Faucet):", address(tWETH));
        console2.log("vtETH (Base):", address(vtETH));
        console2.log("svtETH (Core):", address(svtETH));
        console2.log("vtETHx (Boost):", address(vtETHx));
        console2.log("ethManager:", address(ethManager));

        console2.log("=== vtBTC Suite ===");
        console2.log("tkBTC (Faucet):", address(tkBTC));
        console2.log("vtBTC (Base):", address(vtBTC));
        console2.log("svtBTC (Core):", address(svtBTC));
        console2.log("vtBTCx (Boost):", address(vtBTCx));
        console2.log("btcManager:", address(btcManager));
    }
}
