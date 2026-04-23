const { ethers } = require("hardhat");

async function main() {
  const HealthCrowdfunding = await ethers.getContractFactory("HealthCrowdfunding");

  const contract = await HealthCrowdfunding.deploy();
  await contract.deployed();

  console.log("HealthCrowdfunding deployed to:", contract.address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
