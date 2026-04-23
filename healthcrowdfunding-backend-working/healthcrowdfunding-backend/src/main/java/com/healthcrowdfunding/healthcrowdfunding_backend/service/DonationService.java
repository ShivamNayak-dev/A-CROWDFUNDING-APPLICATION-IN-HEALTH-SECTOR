package com.healthcrowdfunding.healthcrowdfunding_backend.service;

import com.healthcrowdfunding.healthcrowdfunding_backend.dto.DonationRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Donation;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.DonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final CampaignService campaignService;

    public DonationService(DonationRepository donationRepository,
                           CampaignService campaignService) {
        this.donationRepository = donationRepository;
        this.campaignService = campaignService;
    }

    @Transactional
    public Donation donate(Long campaignId, Long donorUserId, DonationRequest request) {
        Donation donation = new Donation();
        donation.setCampaignId(campaignId);
        donation.setDonorUserId(request.getIsAnonymous() ? null : donorUserId);
        donation.setAmount(request.getAmount());
        donation.setDonorName(request.getIsAnonymous() ? "Anonymous" : request.getDonorName());
        donation.setIsAnonymous(request.getIsAnonymous());
        donation.setPaymentMethod(request.getPaymentMethod());
        donation.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        donation.setDonatedAt(LocalDateTime.now());

        Donation saved = donationRepository.save(donation);

        // Update campaign's currentAmount
        campaignService.addDonationAmount(campaignId, request.getAmount());

        return saved;
    }

    public List<Donation> getDonationsForCampaign(Long campaignId) {
        return donationRepository.findByCampaignId(campaignId);
    }

    public List<Donation> getMyDonations(Long userId) {
        return donationRepository.findByDonorUserId(userId);
    }
}