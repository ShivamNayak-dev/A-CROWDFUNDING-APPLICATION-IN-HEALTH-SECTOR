package com.healthcrowdfunding.healthcrowdfunding_backend.controller;

import com.healthcrowdfunding.healthcrowdfunding_backend.dto.AuthResponse;
import com.healthcrowdfunding.healthcrowdfunding_backend.dto.LoginRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.dto.SignupRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.UserRepository;
import com.healthcrowdfunding.healthcrowdfunding_backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173") // adjust if needed
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(AuthService authService, UserRepository userRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        authService.signup(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        String token = authService.login(request);
        String role = userRepository.findByEmail(request.getEmail()).get().getRole().name();
        return ResponseEntity.ok(new AuthResponse(token, role));
    }
}