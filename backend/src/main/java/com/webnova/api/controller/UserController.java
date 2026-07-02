package com.webnova.api.controller;

import com.webnova.api.model.OrganizationMember;
import com.webnova.api.model.User;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final OrganizationMemberRepository organizationMemberRepository;

    public UserController(UserRepository userRepository, OrganizationMemberRepository organizationMemberRepository) {
        this.userRepository = userRepository;
        this.organizationMemberRepository = organizationMemberRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body("Not authenticated");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }

        List<OrganizationMember> memberships = organizationMemberRepository.findByUserId(user.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("email", user.getEmail());
        response.put("firstName", user.getFirstName());
        response.put("lastName", user.getLastName());
        response.put("profileImageUrl", user.getProfileImageUrl());
        response.put("role", user.getRole());
        response.put("organizations", memberships.stream().map(m -> {
            Map<String, Object> orgMap = new HashMap<>();
            orgMap.put("id", m.getOrganization().getId());
            orgMap.put("name", m.getOrganization().getName());
            orgMap.put("slug", m.getOrganization().getSlug());
            orgMap.put("role", m.getRole());
            orgMap.put("creditsBalance", m.getOrganization().getCreditsBalance());
            orgMap.put("subscriptionPlan", m.getOrganization().getSubscriptionPlan());
            return orgMap;
        }).collect(Collectors.toList()));

        return ResponseEntity.ok(response);
    }
}
