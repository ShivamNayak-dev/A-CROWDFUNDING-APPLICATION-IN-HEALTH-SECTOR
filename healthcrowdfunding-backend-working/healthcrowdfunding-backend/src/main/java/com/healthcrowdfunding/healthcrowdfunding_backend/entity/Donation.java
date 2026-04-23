package com.healthcrowdfunding.healthcrowdfunding_backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "donations")
public class Donation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long campaignId;
    private Long donorUserId;        // null if anonymous

    private Double amount;
    private String donorName;        // name shown on campaign (or "Anonymous")
    private Boolean isAnonymous;

    private String paymentMethod;    // "card", "upi", "netbanking"
    private String transactionRef;   // mock transaction ID for now

    private LocalDateTime donatedAt;
}