package com.healthcrowdfunding.healthcrowdfunding_backend.repository;

import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Campaign;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.CampaignStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CampaignRepository extends JpaRepository<Campaign, Long> {

    List<Campaign> findByStatus(CampaignStatus status);

    List<Campaign> findByCreatedByUserId(Long userId);
}