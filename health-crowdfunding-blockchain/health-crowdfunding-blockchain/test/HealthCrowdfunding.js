import { expect } from "chai";
import hre from "hardhat";

describe("HealthCrowdfunding", function () {

  it("should allow creator to withdraw after goal is reached", async function () {

    // Get two accounts: creator and donor
    const [creator, donor] = await hre.ethers.getSigners();

    // Deploy contract using creator account
    const HealthCrowdfunding =
      await hre.ethers.getContractFactory("HealthCrowdfunding", creator);
    const contract = await HealthCrowdfunding.deploy();
    await contract.waitForDeployment();

    // Create a campaign (goal = 1 ETH)
    await contract.createCampaign(
      "John Doe",
      "Heart surgery",
      hre.ethers.parseEther("1")
    );

    // Donate 1 ETH from donor account
    await contract.connect(donor).donate(0, {
      value: hre.ethers.parseEther("1"),
    });

    // Record creator balance BEFORE withdrawal
    const balanceBefore = await hre.ethers.provider.getBalance(
      creator.address
    );

    // Withdraw funds (called by creator)
    const tx = await contract.withdraw(0);
    await tx.wait();

    // Record creator balance AFTER withdrawal
    const balanceAfter = await hre.ethers.provider.getBalance(
      creator.address
    );

    // Check that creator received ETH
    expect(balanceAfter).to.be.gt(balanceBefore);
  });

});
