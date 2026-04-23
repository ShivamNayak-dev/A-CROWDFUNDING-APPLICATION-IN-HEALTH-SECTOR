package com.healthcrowdfunding.healthcrowdfunding_backend.controller;

import com.healthcrowdfunding.healthcrowdfunding_backend.dto.DonationRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Donation;
import com.healthcrowdfunding.healthcrowdfunding_backend.security.JwtUtil;
import com.healthcrowdfunding.healthcrowdfunding_backend.service.DonationService;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donate")
@CrossOrigin(origins = "http://localhost:5173")
public class DonationController {

    private final DonationService donationService;
    private final JwtUtil jwtUtil;

    public DonationController(DonationService donationService, JwtUtil jwtUtil) {
        this.donationService = donationService;
        this.jwtUtil = jwtUtil;
    }

    // POST /api/donate/{campaignId} — make a donation (requires login)
    @PostMapping("/{campaignId}")
    public ResponseEntity<Donation> donate(
            @PathVariable Long campaignId,
            @RequestBody DonationRequest request,
            @RequestHeader("Authorization") String authHeader) {

        Claims claims = jwtUtil.extractClaims(authHeader.substring(7));
        Long userId = claims.get("userId", Long.class);

        return ResponseEntity.ok(donationService.donate(campaignId, userId, request));
    }

    // GET /api/donate/campaign/{campaignId} — get all donations for a campaign (public)
    @GetMapping("/campaign/{campaignId}")
    public ResponseEntity<List<Donation>> getCampaignDonations(@PathVariable Long campaignId) {
        return ResponseEntity.ok(donationService.getDonationsForCampaign(campaignId));
    }

    // GET /api/donate/my — get logged-in user's donation history
    @GetMapping("/my")
    public ResponseEntity<List<Donation>> getMyDonations(
            @RequestHeader("Authorization") String authHeader) {
        Claims claims = jwtUtil.extractClaims(authHeader.substring(7));
        Long userId = claims.get("userId", Long.class);
        return ResponseEntity.ok(donationService.getMyDonations(userId));
    }
}