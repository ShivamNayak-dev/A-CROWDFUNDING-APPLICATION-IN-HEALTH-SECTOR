package com.healthcrowdfunding.healthcrowdfunding_backend.dto;

import lombok.Data;

@Data
public class DonationRequest {
    private Double amount;
    private String donorName;       // ignored if isAnonymous = true
    private Boolean isAnonymous;
    private String paymentMethod;   // "card", "upi", "netbanking"
}