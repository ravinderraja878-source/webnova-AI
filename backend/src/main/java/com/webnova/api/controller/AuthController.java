package com.webnova.api.controller;

import com.webnova.api.dto.AuthResponse;
import com.webnova.api.dto.SignInRequest;
import com.webnova.api.dto.SignUpRequest;
import com.webnova.api.model.Organization;
import com.webnova.api.model.OrganizationMember;
import com.webnova.api.model.User;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.repository.OrganizationRepository;
import com.webnova.api.repository.UserRepository;
import com.webnova.api.security.JwtTokenProvider;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(UserRepository userRepository,
                          OrganizationRepository organizationRepository,
                          OrganizationMemberRepository organizationMemberRepository,
                          PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.organizationMemberRepository = organizationMemberRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignUpRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email is already registered!");
        }

        // 1. Create and Save User
        User user = new User();
        user.setId(UUID.randomUUID().toString());
        user.setEmail(signUpRequest.getEmail());
        user.setPasswordHash(passwordEncoder.encode(signUpRequest.getPassword()));
        user.setFirstName(signUpRequest.getFirstName());
        user.setLastName(signUpRequest.getLastName());
        user.setRole("USER");
        userRepository.save(user);

        // 2. Create Organization Slug & Organization
        String slug = signUpRequest.getOrganizationName().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", "-");
        if (organizationRepository.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 6);
        }

        Organization org = new Organization();
        org.setId(UUID.randomUUID().toString());
        org.setName(signUpRequest.getOrganizationName());
        org.setSlug(slug);
        org.setSubscriptionPlan("FREE");
        org.setSubscriptionStatus("ACTIVE");
        org.setCreditsBalance(100);
        organizationRepository.save(org);

        // 3. Create Membership mapping
        OrganizationMember member = new OrganizationMember();
        member.setId(UUID.randomUUID().toString());
        member.setOrganization(org);
        member.setUser(user);
        member.setRole("OWNER");
        organizationMemberRepository.save(member);

        // 4. Generate Auth JWT Token
        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());

        AuthResponse authResponse = new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                org.getId(),
                org.getName(),
                org.getSlug(),
                org.getCreditsBalance()
        );

        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody SignInRequest signInRequest) {
        User user = userRepository.findByEmail(signInRequest.getEmail())
                .orElse(null);

        if (user == null || !passwordEncoder.matches(signInRequest.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password!");
        }

        // Fetch User's Organizations (Pick the first one or default workspace)
        List<OrganizationMember> memberships = organizationMemberRepository.findByUserId(user.getId());
        if (memberships.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("User does not belong to any organization. Please contact admin.");
        }

        OrganizationMember defaultMember = memberships.get(0);
        Organization org = defaultMember.getOrganization();

        // Generate Token
        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());

        AuthResponse authResponse = new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                org.getId(),
                org.getName(),
                org.getSlug(),
                org.getCreditsBalance()
        );

        return ResponseEntity.ok(authResponse);
    }
}
