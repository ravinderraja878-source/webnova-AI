package com.webnova.api.controller;

import com.webnova.api.dto.GenerateRequest;
import com.webnova.api.model.Organization;
import com.webnova.api.model.OrganizationMember;
import com.webnova.api.model.Project;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.service.ProjectGenerationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/generate")
public class GenerationController {

    private final ProjectGenerationService generationService;
    private final OrganizationMemberRepository organizationMemberRepository;

    public GenerationController(ProjectGenerationService generationService,
                                OrganizationMemberRepository organizationMemberRepository) {
        this.generationService = generationService;
        this.organizationMemberRepository = organizationMemberRepository;
    }

    private Organization getValidatedOrg(Authentication authentication, String orgIdHeader) {
        String userId = (String) authentication.getCredentials();
        List<OrganizationMember> memberships = organizationMemberRepository.findByUserId(userId);
        if (memberships.isEmpty()) {
            return null;
        }

        if (orgIdHeader != null && !orgIdHeader.trim().isEmpty()) {
            Optional<OrganizationMember> match = memberships.stream()
                    .filter(m -> m.getOrganization().getId().equals(orgIdHeader))
                    .findFirst();
            return match.map(OrganizationMember::getOrganization).orElse(null);
        }

        return memberships.get(0).getOrganization();
    }

    @PostMapping
    public ResponseEntity<?> generateProject(Authentication authentication,
                                             @Valid @RequestBody GenerateRequest request,
                                             @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        try {
            // 1. Initialize project and deduct credits
            Project project = generationService.initProject(org, request.getPrompt(), request.getProjectType(), request.getName());

            // 2. Run agent generation pipeline asynchronously in background
            generationService.generateProjectAsync(project.getId());

            return ResponseEntity.ok(project);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to queue project generation");
        }
    }
}
