// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HealthCrowdfunding {

    // Structure to store campaign details
    struct Campaign {
        address payable creator;
        string patientName;
        string description;
        uint256 goalAmount;
        uint256 raisedAmount;
        bool withdrawn;
    }

    // Total number of campaigns
    uint256 public campaignCount;

    // Mapping campaign ID to Campaipgn data
    mapping(uint256 => Campaign) public campaigns;

    // Create a new health crowdfunding campaign
    function createCampaign(
        string memory _patientName,
        string memory _description,
        uint256 _goalAmount
    ) public {
        require(_goalAmount > 0, "Goal must be greater than zero");

        campaigns[campaignCount] = Campaign({
            creator: payable(msg.sender),
            patientName: _patientName,
            description: _description,
            goalAmount: _goalAmount,
            raisedAmount: 0,
            withdrawn: false
        });

        campaignCount++;
    }

    // Donate ETH to a campaign
    function donate(uint256 _campaignId) public payable {
        require(msg.value > 0, "Donation must be greater than zero");

        Campaign storage campaign = campaigns[_campaignId];
        campaign.raisedAmount += msg.value;
    }

    // Withdraw funds after goal is reached
    function withdraw(uint256 _campaignId) public {
        Campaign storage campaign = campaigns[_campaignId];

        // Rule 1: Only campaign creator can withdraw
        require(msg.sender == campaign.creator, "Not campaign creator");

        // Rule 2: Goal amount must be reached
        require(
            campaign.raisedAmount >= campaign.goalAmount,
            "Goal not reached"
        );

        // Rule 3: Funds can be withdrawn only once
        require(!campaign.withdrawn, "Funds already withdrawn");

        campaign.withdrawn = true;
        campaign.creator.transfer(campaign.raisedAmount);
    }
}
