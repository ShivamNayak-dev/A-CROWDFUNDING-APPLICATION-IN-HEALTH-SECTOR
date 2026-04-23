package com.healthcrowdfunding.healthcrowdfunding_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthcrowdfunding.healthcrowdfunding_backend.dto.CampaignCreateRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Campaign;
import com.healthcrowdfunding.healthcrowdfunding_backend.security.JwtUtil;
import com.healthcrowdfunding.healthcrowdfunding_backend.service.CampaignService;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/campaign")
@CrossOrigin(origins = "http://localhost:5173")
public class CampaignController {

    private final CampaignService campaignService;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper;

    public CampaignController(CampaignService campaignService, JwtUtil jwtUtil, ObjectMapper objectMapper) {
        this.campaignService = campaignService;
        this.jwtUtil = jwtUtil;
        this.objectMapper = objectMapper;
    }

    // CREATE campaign
    @PostMapping(value = "/create", consumes = "multipart/form-data")
    public ResponseEntity<Campaign> createCampaign(
            @RequestParam("data") String dataJson,
            @RequestParam("documents") MultipartFile[] documents,
            @RequestHeader("Authorization") String authHeader) throws Exception {

        // Parse JSON string manually — fixes Postman octet-stream issue
        CampaignCreateRequest request = objectMapper.readValue(dataJson, CampaignCreateRequest.class);

        String token = authHeader.substring(7);
        Claims claims = jwtUtil.extractClaims(token);
        Long userId = claims.get("userId", Long.class);

        Campaign campaign = new Campaign();
        campaign.setPatientName(request.getPatientName());
        campaign.setAge(request.getAge());
        campaign.setMedicalCondition(request.getCondition());
        campaign.setCity(request.getCity());
        campaign.setRelationshipToPatient(request.getRelationship());
        campaign.setTargetAmount(request.getTargetAmount());
        campaign.setStory(request.getStory());
        campaign.setContactEmail(request.getContactEmail());
        campaign.setContactPhone(request.getContactPhone());
        
        campaign.setTitle(request.getTitle());
        campaign.setImageUrl(request.getImageUrl());
        campaign.setIsUrgent(request.getIsUrgent() != null ? request.getIsUrgent() : false);
        campaign.setCategory(request.getCategory() != null ? request.getCategory() : "general");

        return ResponseEntity.ok(campaignService.createCampaign(campaign, documents, userId));
    }

    // GET all approved campaigns (PUBLIC)
    @GetMapping("/all")
    public ResponseEntity<List<Campaign>> getApprovedCampaigns() {
        return ResponseEntity.ok(campaignService.getApprovedCampaigns());
    }

    // GET single campaign by ID (PUBLIC)
    @GetMapping("/{id}")
    public ResponseEntity<Campaign> getCampaignById(@PathVariable Long id) {
        return ResponseEntity.ok(campaignService.getCampaignById(id));
    }

    // GET my campaigns (requires login)
    @GetMapping("/my")
    public ResponseEntity<List<Campaign>> getMyCampaigns(
            @RequestHeader("Authorization") String authHeader) {
        Claims claims = jwtUtil.extractClaims(authHeader.substring(7));
        Long userId = claims.get("userId", Long.class);
        return ResponseEntity.ok(campaignService.getCampaignsByUser(userId));
    }
    
    
}