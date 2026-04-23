const { ethers } = require("hardhat");

async function main() {
  const HealthCrowdfunding =
    await ethers.getContractFactory("HealthCrowdfunding");

  const contract = await HealthCrowdfunding.deploy();
  await contract.waitForDeployment();

  console.log(
    "HealthCrowdfunding deployed to:",
    await contract.getAddress()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
