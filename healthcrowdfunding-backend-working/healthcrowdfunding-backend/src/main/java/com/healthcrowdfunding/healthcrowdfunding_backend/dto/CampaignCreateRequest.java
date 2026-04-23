package com.healthcrowdfunding.healthcrowdfunding_backend.dto;

import lombok.Data;

@Data
public class CampaignCreateRequest {
    private String title;
    private String patientName;
    private Integer age;
    private String condition;
    private String city;
    private String relationship;
    private Double targetAmount;
    private String story;
    private String contactEmail;
    private String contactPhone;
    private String imageUrl;
    private Boolean isUrgent;
    private String category;
}