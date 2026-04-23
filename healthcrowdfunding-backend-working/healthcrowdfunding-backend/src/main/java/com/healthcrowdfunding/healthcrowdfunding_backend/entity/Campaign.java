package com.healthcrowdfunding.healthcrowdfunding_backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "campaigns")
public class Campaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Patient details
    private String patientName;
    private Integer age;
    private String medicalCondition;
    private String city;
    private String relationshipToPatient;

    // Fundraiser info
    @Column(length = 3000)
    private String story;

    private Double targetAmount;
    private Double currentAmount;

    private String contactEmail;
    private String contactPhone;

    // Display fields (for frontend cards)
    private String title;
    private String imageUrl;
    private Boolean isUrgent;
    private String category;  // "children", "critical", "general"

    // System fields
    @Enumerated(EnumType.STRING)
    private CampaignStatus status;

    private Long createdByUserId;
    private LocalDateTime createdAt;

    private Long approvedByAdminId;
    private LocalDateTime approvedAt;

    // Blockchain (later)
    private String blockchainContractAddress;
}