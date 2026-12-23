// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {VantusBaseToken} from "../src/VantusBaseToken.sol";
import {VantusTrancheVault} from "../src/VantusTrancheVault.sol";
import {VantusTrancheManager} from "../src/VantusTrancheManager.sol";

contract MockUSDC is ERC20 {
    constructor() ERC20("USD Coin", "USDC") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

contract VantusProtocolTest is Test {
    MockUSDC usdc;
    VantusBaseToken vtUSD;
    VantusTrancheVault svtUSD;
    VantusTrancheVault vtUSDx;
    VantusTrancheManager manager;

    address admin = address(0xA11CE);
    address alice = address(0xB0B);
    address bob = address(0xCAFE);

    function setUp() public {
        usdc = new MockUSDC();

        vm.startPrank(admin);
        vtUSD = new VantusBaseToken("Vantus USD", "vtUSD", address(usdc), 24 hours, admin);
        svtUSD = new VantusTrancheVault(IERC20(address(vtUSD)), "Vantus Senior USD", "svtUSD", false, admin);
        vtUSDx = new VantusTrancheVault(IERC20(address(vtUSD)), "Vantus Junior USD", "vtUSDx", true, admin);
        manager = new VantusTrancheManager(address(vtUSD), address(svtUSD), address(vtUSDx), admin);
        vtUSD.grantRole(vtUSD.MANAGER_ROLE(), address(manager));
        vm.stopPrank();

        // Fund accounts
        usdc.mint(admin, 100_000e6);
        usdc.mint(alice, 800_000e6);
        usdc.mint(bob, 200_000e6);

        // Admin funds Reserve with 50,000 vtUSD
        vm.startPrank(admin);
        usdc.approve(address(vtUSD), 50_000e6);
        vtUSD.mint(50_000e6, admin);
        vtUSD.approve(address(manager), 50_000e6);
        manager.fundReserve(50_000e6);
        vm.stopPrank();
    }

    function testMintAndCooldownRedeem() public {
        vm.startPrank(alice);
        usdc.approve(address(vtUSD), 10_000e6);
        vtUSD.mint(10_000e6, alice);
        assertEq(vtUSD.balanceOf(alice), 10_000e6);

        uint256 reqId = vtUSD.requestRedeem(4_000e6);
        assertEq(vtUSD.balanceOf(alice), 6_000e6);

        // Cannot claim before 24h cooldown
        vm.expectRevert(VantusBaseToken.CooldownNotElapsed.selector);
        vtUSD.claimRedeem(reqId);

        vm.warp(block.timestamp + 24 hours);
        uint256 beforeBal = usdc.balanceOf(alice);
        vtUSD.claimRedeem(reqId);
        assertEq(usdc.balanceOf(alice) - beforeBal, 4_000e6);
        vm.stopPrank();
    }

    function testYieldDistributionBoostsJuniorOverSenior() public {
        // Alice puts 800k in Senior, Bob puts 200k in Junior
        vm.startPrank(alice);
        usdc.approve(address(vtUSD), 800_000e6);
        vtUSD.mint(800_000e6, alice);
        vtUSD.approve(address(svtUSD), 800_000e6);
        svtUSD.deposit(800_000e6, alice);
        vm.stopPrank();

        vm.startPrank(bob);
        usdc.approve(address(vtUSD), 200_000e6);
        vtUSD.mint(200_000e6, bob);
        vtUSD.approve(address(vtUSDx), 200_000e6);
        vtUSDx.deposit(200_000e6, bob);
        vm.stopPrank();

        // Distribute 100,000 vtUSD profit
        vm.prank(admin);
        manager.distributeYield(100_000e6);

        // Reserve got 10% (10k) -> 60k total
        assertEq(manager.reserveBalance(), 60_000e6);

        // Senior share price growth vs Junior share price growth
        uint256 seniorRate = (svtUSD.totalAssets() - 800_000e6) * 1e6 / 800_000e6;
        uint256 juniorRate = (vtUSDx.totalAssets() - 200_000e6) * 1e6 / 200_000e6;

        assertGt(juniorRate, seniorRate);
        // Junior boost is 1.8x Senior rate
        assertApproxEqRel(juniorRate, (seniorRate * 18) / 10, 0.001e18);
    }

    function testLossWaterfallReserveOnly() public {
        _seedVaults();

        // 30k loss < 50k Reserve -> Reserve absorbs 100%, Junior & Senior untouched
        vm.prank(admin);
        manager.reportLoss(30_000e6);

        assertEq(manager.reserveBalance(), 20_000e6);
        assertEq(vtUSDx.totalAssets(), 200_000e6);
        assertEq(svtUSD.totalAssets(), 800_000e6);
    }

    function testLossWaterfallExhaustsReserveAndHitsJuniorProtectsSenior() public {
        _seedVaults();

        // 120k loss -> 50k Reserve + 70k Junior; Senior 100% protected!
        vm.prank(admin);
        manager.reportLoss(120_000e6);

        assertEq(manager.reserveBalance(), 0);
        assertEq(vtUSDx.totalAssets(), 130_000e6);
        assertEq(svtUSD.totalAssets(), 800_000e6);
    }

    function testLossWaterfallCatastrophicOverflowHitsSenior() public {
        _seedVaults();

        // 300k loss -> 50k Reserve + 200k Junior + 50k Senior
        vm.prank(admin);
        manager.reportLoss(300_000e6);

        assertEq(manager.reserveBalance(), 0);
        assertEq(vtUSDx.totalAssets(), 0);
        assertEq(svtUSD.totalAssets(), 750_000e6);
    }

    function _seedVaults() internal {
        vm.startPrank(alice);
        usdc.approve(address(vtUSD), 800_000e6);
        vtUSD.mint(800_000e6, alice);
        vtUSD.approve(address(svtUSD), 800_000e6);
        svtUSD.deposit(800_000e6, alice);
        vm.stopPrank();

        vm.startPrank(bob);
        usdc.approve(address(vtUSD), 200_000e6);
        vtUSD.mint(200_000e6, bob);
        vtUSD.approve(address(vtUSDx), 200_000e6);
        vtUSDx.deposit(200_000e6, bob);
        vm.stopPrank();
    }
}
