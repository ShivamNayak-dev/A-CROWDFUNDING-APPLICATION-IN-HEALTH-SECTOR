package com.healthcrowdfunding.healthcrowdfunding_backend.controller;

import com.healthcrowdfunding.healthcrowdfunding_backend.dto.AdminStatsResponse;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.User;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.CampaignRepository;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.DonationRepository;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final UserRepository userRepository;
    private final CampaignRepository campaignRepository;
    private final DonationRepository donationRepository;

    public AdminController(UserRepository userRepository,
                           CampaignRepository campaignRepository,
                           DonationRepository donationRepository) {
        this.userRepository = userRepository;
        this.campaignRepository = campaignRepository;
        this.donationRepository = donationRepository;
    }

    // GET all users (for admin user management table)
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // GET dashboard statistics
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats() {
        long totalCampaigns = campaignRepository.count();
        long totalUsers = userRepository.count();
        long totalDonations = donationRepository.count();
        Double totalRaised = donationRepository.sumAllDonations();

        AdminStatsResponse stats = new AdminStatsResponse(
            totalCampaigns,
            totalUsers,
            totalDonations,
            totalRaised != null ? totalRaised : 0.0
        );
        return ResponseEntity.ok(stats);
    }
}