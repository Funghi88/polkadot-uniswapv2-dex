const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const networkName = hre.network.name;
  const isTestnet = networkName === "polkadotHubTestnet";

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Network:", networkName);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // On testnet, use no overrides so the chain accepts the tx (it rejects custom gasPrice/gasLimit).
  // On local, optional overrides for consistency.
  const overrides = isTestnet ? {} : { gasLimit: 10_000_000 };

  // Deploy Factory
  console.log("\nDeploying UniswapV2Factory...");
  const Factory = await hre.ethers.getContractFactory("UniswapV2Factory");
  const factory = await Factory.deploy(deployer.address, overrides);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("UniswapV2Factory deployed to:", factoryAddress);

  if (isTestnet) await new Promise((r) => setTimeout(r, 3000));

  // Deploy ERC20 Tokens for testing
  console.log("\nDeploying ERC20 tokens...");
  const TokenA = await hre.ethers.getContractFactory("ERC20");
  const tokenA = await TokenA.deploy("Token A", "TKA", 1000000, overrides);
  await tokenA.waitForDeployment();
  const tokenAAddress = await tokenA.getAddress();
  console.log("Token A deployed to:", tokenAAddress);

  const tokenB = await TokenA.deploy("Token B", "TKB", 1000000, overrides);
  await tokenB.waitForDeployment();
  const tokenBAddress = await tokenB.getAddress();
  console.log("Token B deployed to:", tokenBAddress);

  // Deploy Router (using deployer address as WETH placeholder)
  console.log("\nDeploying UniswapV2Router02...");
  const Router = await hre.ethers.getContractFactory("UniswapV2Router02");
  const router = await Router.deploy(factoryAddress, deployer.address, overrides);
  await router.waitForDeployment();
  const routerAddress = await router.getAddress();
  console.log("UniswapV2Router02 deployed to:", routerAddress);

  // Create a pair
  console.log("\nCreating pair...");
  const tx = await factory.createPair(tokenAAddress, tokenBAddress, isTestnet ? {} : { gasLimit: 500000 });
  await tx.wait();
  const pairAddress = await factory.getPair(tokenAAddress, tokenBAddress);
  console.log("Pair created at:", pairAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("Factory:", factoryAddress);
  console.log("Router:", routerAddress);
  console.log("Token A:", tokenAAddress);
  console.log("Token B:", tokenBAddress);
  console.log("Pair:", pairAddress);

  // Save addresses to a file for frontend use
  const fs = require("fs");
  const addresses = {
    factory: factoryAddress,
    router: routerAddress,
    tokenA: tokenAAddress,
    tokenB: tokenBAddress,
    pair: pairAddress,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
  };
  fs.writeFileSync(
    "./deployment-addresses.json",
    JSON.stringify(addresses, null, 2)
  );
  console.log("\nAddresses saved to deployment-addresses.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
