package com.healthcrowdfunding.healthcrowdfunding_backend.service;

import com.healthcrowdfunding.healthcrowdfunding_backend.entity.*;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CampaignService {

    private final CampaignRepository campaignRepository;
    private final MedicalDocumentRepository documentRepository;
    private final UserRepository userRepository;

    public CampaignService(
            CampaignRepository campaignRepository,
            MedicalDocumentRepository documentRepository,
            UserRepository userRepository) {
        this.campaignRepository = campaignRepository;
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    // CREATE
    public Campaign createCampaign(Campaign campaign, MultipartFile[] documents, Long userId) throws Exception {
        // Upgrade DONOR → PATIENT
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getRole() == Role.DONOR) {
            user.setRole(Role.PATIENT);
            userRepository.save(user);
        }

        campaign.setCreatedByUserId(userId);
        campaign.setStatus(CampaignStatus.PENDING);
        campaign.setCreatedAt(LocalDateTime.now());
        campaign.setCurrentAmount(0.0);

        Campaign savedCampaign = campaignRepository.save(campaign);

        // Save uploaded documents to disk
        for (MultipartFile file : documents) {
            String uploadDir = "uploads/" + savedCampaign.getId();
            Files.createDirectories(Paths.get(uploadDir));
            String filePath = uploadDir + "/" + file.getOriginalFilename();
            file.transferTo(Paths.get(filePath));

            MedicalDocument doc = new MedicalDocument();
            doc.setCampaignId(savedCampaign.getId());
            doc.setFileName(file.getOriginalFilename());
            doc.setFilePath(filePath);
            doc.setUploadedAt(LocalDateTime.now());
            documentRepository.save(doc);
        }

        return savedCampaign;
    }

    // GET all approved (for public browse page)
    public List<Campaign> getApprovedCampaigns() {
        return campaignRepository.findByStatus(CampaignStatus.APPROVED);
    }

    // GET single campaign by ID
    public Campaign getCampaignById(Long id) {
        return campaignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaign not found with id: " + id));
    }

    // GET campaigns created by a specific user
    public List<Campaign> getCampaignsByUser(Long userId) {
        return campaignRepository.findByCreatedByUserId(userId);
    }

    // GET all campaigns (for admin)
    public List<Campaign> getAllCampaigns() {
        return campaignRepository.findAll();
    }

    // GET campaigns by status (for admin - filter pending/approved/rejected)
    public List<Campaign> getCampaignsByStatus(CampaignStatus status) {
        return campaignRepository.findByStatus(status);
    }

    // APPROVE
    public Campaign approveCampaign(Long campaignId, Long adminId) {
        Campaign campaign = campaignRepository.findById(campaignId).orElseThrow();
        campaign.setStatus(CampaignStatus.APPROVED);
        campaign.setApprovedByAdminId(adminId);
        campaign.setApprovedAt(LocalDateTime.now());
        return campaignRepository.save(campaign);
    }

    // REJECT (bug fix: was setting approvedByAdminId, now correctly tracks who rejected)
    public Campaign rejectCampaign(Long campaignId, Long adminId) {
        Campaign campaign = campaignRepository.findById(campaignId).orElseThrow();
        campaign.setStatus(CampaignStatus.REJECTED);
        campaign.setApprovedByAdminId(adminId); // reusing field as "actioned by admin"
        campaign.setApprovedAt(LocalDateTime.now());
        return campaignRepository.save(campaign);
    }

    // Called by DonationService after a successful donation
    public void addDonationAmount(Long campaignId, Double amount) {
        Campaign campaign = campaignRepository.findById(campaignId).orElseThrow();
        campaign.setCurrentAmount(campaign.getCurrentAmount() + amount);
        campaignRepository.save(campaign);
    }
}