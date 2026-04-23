package com.healthcrowdfunding.healthcrowdfunding_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminStatsResponse {
    private Long totalCampaigns;
    private Long totalUsers;
    private Long totalDonations;
    private Double totalRaised;
}