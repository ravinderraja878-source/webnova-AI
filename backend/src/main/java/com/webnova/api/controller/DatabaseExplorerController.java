package com.webnova.api.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webnova.api.model.Organization;
import com.webnova.api.model.OrganizationMember;
import com.webnova.api.model.Project;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/database")
public class DatabaseExplorerController {

    private final ProjectRepository projectRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final ObjectMapper objectMapper;

    public DatabaseExplorerController(ProjectRepository projectRepository,
                                      OrganizationMemberRepository organizationMemberRepository) {
        this.projectRepository = projectRepository;
        this.organizationMemberRepository = organizationMemberRepository;
        this.objectMapper = new ObjectMapper();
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

    @GetMapping("/{projectId}/schema")
    public ResponseEntity<?> getSchema(Authentication authentication,
                                        @PathVariable String projectId,
                                        @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Optional<Project> projectOpt = projectRepository.findById(projectId);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project p = projectOpt.get();
        if (!p.getOrganization().getId().equals(org.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this project");
        }

        try {
            List<Map<String, Object>> schemaList = objectMapper.readValue(
                    p.getDatabaseSchemaJson(),
                    new TypeReference<List<Map<String, Object>>>() {}
            );
            return ResponseEntity.ok(schemaList);
        } catch (Exception e) {
            return ResponseEntity.ok(Collections.emptyList());
        }
    }

    @GetMapping("/{projectId}/tables/{tableName}/data")
    public ResponseEntity<?> getTableData(Authentication authentication,
                                          @PathVariable String projectId,
                                          @PathVariable String tableName,
                                          @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Optional<Project> projectOpt = projectRepository.findById(projectId);
        if (projectOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project p = projectOpt.get();
        if (!p.getOrganization().getId().equals(org.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this project");
        }

        List<Map<String, Object>> mockRows = new ArrayList<>();
        String tbl = tableName.toLowerCase();

        if (tbl.equals("reservations")) {
            mockRows.add(Map.of("id", "res-101", "customer_name", "Sarah Connor", "guests", 4, "reservation_time", "2026-07-02T19:30:00", "special_requests", "Window seat requested"));
            mockRows.add(Map.of("id", "res-102", "customer_name", "James Smith", "guests", 2, "reservation_time", "2026-07-02T20:00:00", "special_requests", "Celebrating anniversary"));
            mockRows.add(Map.of("id", "res-103", "customer_name", "Olivia Wilde", "guests", 6, "reservation_time", "2026-07-03T18:00:00", "special_requests", "High chair for infant"));
        } else if (tbl.equals("menu_items")) {
            mockRows.add(Map.of("id", "menu-201", "name", "Truffle Tagliatelle", "description", "Fresh pasta, black truffle paste.", "price", 24.50, "category", "Entree"));
            mockRows.add(Map.of("id", "menu-202", "name", "Margherita D.O.C.", "description", "San Marzano tomatoes, buffalo mozzarella.", "price", 18.00, "category", "Pizza"));
            mockRows.add(Map.of("id", "menu-203", "name", "Classic Tiramisu", "description", "Mascarpone, espresso, ladyfingers.", "price", 9.50, "category", "Dessert"));
        } else if (tbl.equals("patients")) {
            mockRows.add(Map.of("id", "pat-01", "full_name", "John Miller", "dob", "1988-04-12", "phone", "555-0199", "insurance_carrier", "MetLife", "medical_history", "Penicillin allergy"));
            mockRows.add(Map.of("id", "pat-02", "full_name", "Sophia Lopez", "dob", "1995-10-23", "phone", "555-0143", "insurance_carrier", "Cigna", "medical_history", "None"));
        } else if (tbl.equals("appointments")) {
            mockRows.add(Map.of("id", "apt-301", "patient_id", "pat-01", "treatment_type", "Root Canal Therapy", "appointment_time", "2026-07-02T10:00:00", "room_number", 2, "status", "Checked-in"));
            mockRows.add(Map.of("id", "apt-302", "patient_id", "pat-02", "treatment_type", "Teeth Cleaning & Polish", "appointment_time", "2026-07-02T11:30:00", "room_number", 1, "status", "Confirmed"));
        } else if (tbl.equals("listings")) {
            mockRows.add(Map.of("id", "lst-001", "title", "A-Frame Forest Cabin", "price_per_night", 145.00, "location", "Oregon, USA", "rating", 4.98));
            mockRows.add(Map.of("id", "lst-002", "title", "Oceanfront Luxury Villa", "price_per_night", 380.00, "location", "Santorini, Greece", "rating", 4.95));
        } else if (tbl.equals("bookings")) {
            mockRows.add(Map.of("id", "bk-901", "listing_id", "lst-001", "check_in", "2026-07-15", "check_out", "2026-07-20", "total_price", 725.00, "guest_email", "guest@example.com"));
        } else {
            // Generic fallback table rows
            mockRows.add(Map.of("id", "row-01", "name", "Example Resource A", "created_at", "2026-07-01T08:00:00"));
            mockRows.add(Map.of("id", "row-02", "name", "Example Resource B", "created_at", "2026-07-01T09:00:00"));
        }

        return ResponseEntity.ok(mockRows);
    }
}
