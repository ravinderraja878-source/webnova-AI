package com.webnova.api.controller;

import com.webnova.api.model.Organization;
import com.webnova.api.model.OrganizationMember;
import com.webnova.api.model.Project;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.repository.OrganizationRepository;
import com.webnova.api.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository organizationMemberRepository;

    public ProjectController(ProjectRepository projectRepository,
                             OrganizationRepository organizationRepository,
                             OrganizationMemberRepository organizationMemberRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
        this.organizationMemberRepository = organizationMemberRepository;
    }

    private Organization getValidatedOrg(Authentication authentication, String orgIdHeader) {
        String email = authentication.getName();
        String userId = (String) authentication.getCredentials(); // We set userId as credentials in JwtAuthenticationFilter

        List<OrganizationMember> memberships = organizationMemberRepository.findByUserId(userId);
        if (memberships.isEmpty()) {
            return null;
        }

        // If header is provided, use it and verify user is a member of it
        if (orgIdHeader != null && !orgIdHeader.trim().isEmpty()) {
            Optional<OrganizationMember> match = memberships.stream()
                    .filter(m -> m.getOrganization().getId().equals(orgIdHeader))
                    .findFirst();
            return match.map(OrganizationMember::getOrganization).orElse(null);
        }

        // Otherwise return the first membership org
        return memberships.get(0).getOrganization();
    }

    @GetMapping
    public ResponseEntity<?> getProjects(Authentication authentication,
                                         @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        List<Project> projects = projectRepository.findByOrganizationId(org.getId());
        List<Map<String, Object>> response = new ArrayList<>();

        for (Project p : projects) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("name", p.getName());
            map.put("description", p.getDescription());
            map.put("projectType", p.getProjectType());
            map.put("status", p.getStatus());
            map.put("prompt", p.getPrompt());
            map.put("deploymentUrl", p.getDeploymentUrl());
            map.put("repositoryUrl", p.getRepositoryUrl());
            map.put("createdAt", p.getCreatedAt());
            map.put("updatedAt", p.getUpdatedAt());
            response.add(map);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProject(Authentication authentication,
                                        @PathVariable String id,
                                        @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Optional<Project> projectOpt = projectRepository.findById(id);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project p = projectOpt.get();
        if (!p.getOrganization().getId().equals(org.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this project");
        }

        return ResponseEntity.ok(p);
    }

    @PutMapping("/{id}/layout")
    public ResponseEntity<?> updateLayout(Authentication authentication,
                                          @PathVariable String id,
                                          @RequestBody Map<String, String> body,
                                          @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Optional<Project> projectOpt = projectRepository.findById(id);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project p = projectOpt.get();
        if (!p.getOrganization().getId().equals(org.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this project");
        }

        String layoutJson = body.get("layoutJson");
        p.setEditorLayoutJson(layoutJson);
        projectRepository.save(p);

        return ResponseEntity.ok(Map.of("message", "Layout updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(Authentication authentication,
                                           @PathVariable String id,
                                           @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Optional<Project> projectOpt = projectRepository.findById(id);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project p = projectOpt.get();
        if (!p.getOrganization().getId().equals(org.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this project");
        }

        projectRepository.delete(p);
        return ResponseEntity.ok(Map.of("message", "Project deleted successfully"));
    }
}
