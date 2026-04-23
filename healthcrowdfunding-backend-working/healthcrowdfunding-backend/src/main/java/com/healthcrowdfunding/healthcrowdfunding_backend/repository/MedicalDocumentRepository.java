package com.healthcrowdfunding.healthcrowdfunding_backend.repository;

import com.healthcrowdfunding.healthcrowdfunding_backend.entity.MedicalDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalDocumentRepository extends JpaRepository<MedicalDocument, Long> {

    List<MedicalDocument> findByCampaignId(Long campaignId);

	
}
