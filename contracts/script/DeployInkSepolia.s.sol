// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {MockTestnetUSDC} from "../src/MockTestnetUSDC.sol";
import {VantusBaseToken} from "../src/VantusBaseToken.sol";
import {VantusTrancheVault} from "../src/VantusTrancheVault.sol";
import {VantusTrancheManager} from "../src/VantusTrancheManager.sol";

/// @notice Deploy full Vantus vtUSD testnet suite (tUSDC faucet + vtUSD + svtUSD Core + vtUSDx Boost + Manager) on Ink Sepolia (763373).
contract DeployInkSepolia is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address admin = vm.addr(deployerKey);
        // Short 60-second cooldown on testnet so users can test full withdraw + claim flow live
        uint256 cooldown = vm.envOr("COOLDOWN_SECONDS", uint256(60));

        vm.startBroadcast(deployerKey);

        MockTestnetUSDC tUSDC = new MockTestnetUSDC();
        VantusBaseToken vtUSD = new VantusBaseToken(
            "Vantus USD",
            "vtUSD",
            address(tUSDC),
            cooldown,
            admin
        );
        VantusTrancheVault svtUSD = new VantusTrancheVault(
            IERC20(address(vtUSD)),
            "Vantus Core USD",
            "svtUSD",
            false,
            admin
        );
        VantusTrancheVault vtUSDx = new VantusTrancheVault(
            IERC20(address(vtUSD)),
            "Vantus Boost USD",
            "vtUSDx",
            true,
            admin
        );
        VantusTrancheManager manager = new VantusTrancheManager(
            address(vtUSD),
            address(svtUSD),
            address(vtUSDx),
            admin
        );

        vtUSD.grantRole(vtUSD.MANAGER_ROLE(), address(manager));

        vm.stopBroadcast();

        console2.log("Deployer / Admin:", admin);
        console2.log("tUSDC (Faucet):", address(tUSDC));
        console2.log("vtUSD (Base):", address(vtUSD));
        console2.log("svtUSD (Core):", address(svtUSD));
        console2.log("vtUSDx (Boost):", address(vtUSDx));
        console2.log("VantusTrancheManager:", address(manager));
    }
}
