const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UniswapV2 DEX", function () {
  let factory, tokenA, tokenB, router, pair;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy Factory
    const Factory = await ethers.getContractFactory("UniswapV2Factory");
    factory = await Factory.deploy(owner.address);
    await factory.waitForDeployment();

    // Deploy Tokens
    const Token = await ethers.getContractFactory("ERC20");
    tokenA = await Token.deploy("Token A", "TKA", 1000000);
    await tokenA.waitForDeployment();
    tokenB = await Token.deploy("Token B", "TKB", 1000000);
    await tokenB.waitForDeployment();

    // Deploy Router
    const Router = await ethers.getContractFactory("UniswapV2Router02");
    router = await Router.deploy(await factory.getAddress(), owner.address);
    await router.waitForDeployment();

    // Create Pair
    await factory.createPair(await tokenA.getAddress(), await tokenB.getAddress());
    const pairAddress = await factory.getPair(await tokenA.getAddress(), await tokenB.getAddress());
    const Pair = await ethers.getContractFactory("UniswapV2Pair");
    pair = Pair.attach(pairAddress);
  });

  describe("Factory", function () {
    it("Should create a pair", async function () {
      const pairAddress = await factory.getPair(await tokenA.getAddress(), await tokenB.getAddress());
      expect(pairAddress).to.not.equal(ethers.ZeroAddress);
    });

    it("Should return correct pair for reversed tokens", async function () {
      const pair1 = await factory.getPair(await tokenA.getAddress(), await tokenB.getAddress());
      const pair2 = await factory.getPair(await tokenB.getAddress(), await tokenA.getAddress());
      expect(pair1).to.equal(pair2);
    });

    it("Should track all pairs", async function () {
      const length = await factory.allPairsLength();
      expect(length).to.equal(1);
    });
  });

  describe("Pair", function () {
    it("Should have correct token addresses", async function () {
      const token0 = await pair.token0();
      const token1 = await pair.token1();
      expect([token0, token1]).to.include(await tokenA.getAddress());
      expect([token0, token1]).to.include(await tokenB.getAddress());
    });

    it("Should mint liquidity tokens", async function () {
      const amountA = ethers.parseEther("100");
      const amountB = ethers.parseEther("200");

      await tokenA.transfer(await pair.getAddress(), amountA);
      await tokenB.transfer(await pair.getAddress(), amountB);

      await pair.mint(owner.address);
      const liquidity = await pair.balanceOf(owner.address);
      expect(liquidity).to.be.gt(0);
    });

    it("Should allow adding liquidity", async function () {
      const amountA = ethers.parseEther("100");
      const amountB = ethers.parseEther("200");

      await tokenA.approve(await router.getAddress(), amountA);
      await tokenB.approve(await router.getAddress(), amountB);

      const deadline = Math.floor(Date.now() / 1000) + 3600;
      await router.addLiquidity(
        await tokenA.getAddress(),
        await tokenB.getAddress(),
        amountA,
        amountB,
        0,
        0,
        owner.address,
        deadline
      );

      const liquidity = await pair.balanceOf(owner.address);
      expect(liquidity).to.be.gt(0);
    });

    it("Should allow removing liquidity", async function () {
      // First add liquidity
      const amountA = ethers.parseEther("100");
      const amountB = ethers.parseEther("200");

      await tokenA.approve(await router.getAddress(), amountA);
      await tokenB.approve(await router.getAddress(), amountB);

      const deadline = Math.floor(Date.now() / 1000) + 3600;
      await router.addLiquidity(
        await tokenA.getAddress(),
        await tokenB.getAddress(),
        amountA,
        amountB,
        0,
        0,
        owner.address,
        deadline
      );

      const liquidity = await pair.balanceOf(owner.address);
      await pair.approve(await router.getAddress(), liquidity);

      // Remove liquidity
      await router.removeLiquidity(
        await tokenA.getAddress(),
        await tokenB.getAddress(),
        liquidity,
        0,
        0,
        owner.address,
        deadline
      );

      const finalLiquidity = await pair.balanceOf(owner.address);
      expect(finalLiquidity).to.equal(0);
    });
  });

  describe("Swap", function () {
    beforeEach(async function () {
      // Add initial liquidity
      const amountA = ethers.parseEther("1000");
      const amountB = ethers.parseEther("2000");

      await tokenA.approve(await router.getAddress(), amountA);
      await tokenB.approve(await router.getAddress(), amountB);

      const deadline = Math.floor(Date.now() / 1000) + 3600;
      await router.addLiquidity(
        await tokenA.getAddress(),
        await tokenB.getAddress(),
        amountA,
        amountB,
        0,
        0,
        owner.address,
        deadline
      );
    });

    it("Should calculate swap amounts correctly", async function () {
      const amountIn = ethers.parseEther("100");
      const path = [await tokenA.getAddress(), await tokenB.getAddress()];
      const amounts = await router.getAmountsOut(amountIn, path);
      expect(amounts[1]).to.be.gt(0);
    });

    it("Should perform token swap", async function () {
      const swapAmount = ethers.parseEther("100");
      const path = [await tokenA.getAddress(), await tokenB.getAddress()];
      const amounts = await router.getAmountsOut(swapAmount, path);

      const balanceBefore = await tokenB.balanceOf(owner.address);
      await tokenA.approve(await router.getAddress(), swapAmount);

      const deadline = Math.floor(Date.now() / 1000) + 3600;
      await router.swapExactTokensForTokens(
        swapAmount,
        0,
        path,
        owner.address,
        deadline
      );

      const balanceAfter = await tokenB.balanceOf(owner.address);
      expect(balanceAfter - balanceBefore).to.be.gt(0);
    });
  });
});
