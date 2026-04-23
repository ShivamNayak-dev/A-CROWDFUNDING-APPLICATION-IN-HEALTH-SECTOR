package com.healthcrowdfunding.healthcrowdfunding_backend.service;

import com.healthcrowdfunding.healthcrowdfunding_backend.dto.LoginRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.dto.SignupRequest;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.Role;
import com.healthcrowdfunding.healthcrowdfunding_backend.entity.User;
import com.healthcrowdfunding.healthcrowdfunding_backend.repository.UserRepository;
import com.healthcrowdfunding.healthcrowdfunding_backend.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public void signup(SignupRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(request.getFirstName() + " " + request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.DONOR); // default
        user.setWalletAddress(null);

        userRepository.save(user);
    }

    public String login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        return jwtUtil.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}
