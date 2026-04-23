package com.healthcrowdfunding.healthcrowdfunding_backend.controller;

import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Campaign;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.CampaignStatus;
import com.healthcrowdfunding.healthcrowdfunding_backend.security.JwtUtil;
import com.healthcrowdfunding.healthcrowdfunding_backend.service.CampaignService;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/campaign")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminCampaignController {

    private final CampaignService campaignService;
    private final JwtUtil jwtUtil;

    public AdminCampaignController(CampaignService campaignService, JwtUtil jwtUtil) {
        this.campaignService = campaignService;
        this.jwtUtil = jwtUtil;
    }

    // GET all campaigns (for admin campaigns table - shows all statuses)
    @GetMapping("/all")
    public ResponseEntity<List<Campaign>> getAllCampaigns() {
        return ResponseEntity.ok(campaignService.getAllCampaigns());
    }

    // GET only pending campaigns
    @GetMapping("/pending")
    public ResponseEntity<List<Campaign>> getPendingCampaigns() {
        return ResponseEntity.ok(campaignService.getCampaignsByStatus(CampaignStatus.PENDING));
    }

    // APPROVE a campaign
    @PutMapping("/approve/{id}")
    public ResponseEntity<Campaign> approve(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        Claims claims = jwtUtil.extractClaims(authHeader.substring(7));
        Long adminId = claims.get("userId", Long.class);
        return ResponseEntity.ok(campaignService.approveCampaign(id, adminId));
    }

    // REJECT a campaign
    @PutMapping("/reject/{id}")
    public ResponseEntity<Campaign> reject(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        Claims claims = jwtUtil.extractClaims(authHeader.substring(7));
        Long adminId = claims.get("userId", Long.class);
        return ResponseEntity.ok(campaignService.rejectCampaign(id, adminId));
    }
}