// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {VantusBaseToken} from "../src/VantusBaseToken.sol";
import {VantusTrancheVault} from "../src/VantusTrancheVault.sol";
import {VantusTrancheManager} from "../src/VantusTrancheManager.sol";

/// @notice Deploy Vantus vtUSD product family on Ink Mainnet (57073) or Ink Sepolia (763373).
contract DeployInk is Script {
    function run() external {
        address underlying = vm.envAddress("UNDERLYING_TOKEN");
        address admin = vm.envAddress("ADMIN_ADDRESS");
        uint256 cooldown = vm.envOr("COOLDOWN_SECONDS", uint256(24 hours));

        vm.startBroadcast();

        VantusBaseToken vtUSD = new VantusBaseToken("Vantus USD", "vtUSD", underlying, cooldown, admin);
        VantusTrancheVault svtUSD = new VantusTrancheVault(
            IERC20(address(vtUSD)),
            "Vantus Senior USD",
            "svtUSD",
            false,
            admin
        );
        VantusTrancheVault vtUSDx = new VantusTrancheVault(
            IERC20(address(vtUSD)),
            "Vantus Junior USD",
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

        console2.log("vtUSD:", address(vtUSD));
        console2.log("svtUSD (Senior):", address(svtUSD));
        console2.log("vtUSDx (Junior):", address(vtUSDx));
        console2.log("Manager:", address(manager));
    }
}
