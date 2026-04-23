package com.healthcrowdfunding.healthcrowdfunding_backend.repository;

import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Donation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, Long> {

    List<Donation> findByCampaignId(Long campaignId);

    List<Donation> findByDonorUserId(Long donorUserId);

    // Total amount raised across all campaigns (for admin stats)
    @Query("SELECT SUM(d.amount) FROM Donation d")
    Double sumAllDonations();

    // Total amount raised for a specific campaign
    @Query("SELECT SUM(d.amount) FROM Donation d WHERE d.campaignId = :campaignId")
    Double sumByCampaignId(Long campaignId);
}