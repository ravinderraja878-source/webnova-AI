package com.webnova.api.controller;

import com.webnova.api.model.CreditTransaction;
import com.webnova.api.model.Organization;
import com.webnova.api.model.OrganizationMember;
import com.webnova.api.repository.CreditTransactionRepository;
import com.webnova.api.repository.OrganizationMemberRepository;
import com.webnova.api.repository.OrganizationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final CreditTransactionRepository creditTransactionRepository;

    public BillingController(OrganizationRepository organizationRepository,
                             OrganizationMemberRepository organizationMemberRepository,
                             CreditTransactionRepository creditTransactionRepository) {
        this.organizationRepository = organizationRepository;
        this.organizationMemberRepository = organizationMemberRepository;
        this.creditTransactionRepository = creditTransactionRepository;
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

    @GetMapping("/credits")
    public ResponseEntity<?> getCredits(Authentication authentication,
                                        @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        List<CreditTransaction> transactions = creditTransactionRepository.findByOrganizationIdOrderByCreatedAtDesc(org.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("creditsBalance", org.getCreditsBalance());
        response.put("subscriptionPlan", org.getSubscriptionPlan());
        response.put("subscriptionStatus", org.getSubscriptionStatus());
        response.put("transactions", transactions);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/buy-credits")
    public ResponseEntity<?> buyCredits(Authentication authentication,
                                        @RequestBody Map<String, Integer> body,
                                        @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        Integer amount = body.get("amount");
        if (amount == null || amount <= 0) {
            return ResponseEntity.badRequest().body("Invalid credit amount");
        }

        // Add credits
        org.setCreditsBalance(org.getCreditsBalance() + amount);
        organizationRepository.save(org);

        // Record Transaction
        CreditTransaction tx = new CreditTransaction();
        tx.setId(UUID.randomUUID().toString());
        tx.setOrganization(org);
        tx.setAmount(amount);
        tx.setDescription("Purchased credit pack (Stripe Mock Checkout)");
        creditTransactionRepository.save(tx);

        return ResponseEntity.ok(Map.of(
                "message", "Credits added successfully!",
                "newBalance", org.getCreditsBalance()
        ));
    }

    @PostMapping("/upgrade")
    public ResponseEntity<?> upgradePlan(Authentication authentication,
                                         @RequestBody Map<String, String> body,
                                         @RequestHeader(value = "X-Org-Id", required = false) String orgIdHeader) {
        Organization org = getValidatedOrg(authentication, orgIdHeader);
        if (org == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied or organization not found");
        }

        String plan = body.get("plan"); // PRO, ENTERPRISE
        if (plan == null || (!plan.equalsIgnoreCase("PRO") && !plan.equalsIgnoreCase("ENTERPRISE"))) {
            return ResponseEntity.badRequest().body("Invalid plan name");
        }

        org.setSubscriptionPlan(plan.toUpperCase());
        // Bonus credits for upgrading
        int bonusCredits = plan.equalsIgnoreCase("PRO") ? 500 : 2000;
        org.setCreditsBalance(org.getCreditsBalance() + bonusCredits);
        organizationRepository.save(org);

        // Record Transaction
        CreditTransaction tx = new CreditTransaction();
        tx.setId(UUID.randomUUID().toString());
        tx.setOrganization(org);
        tx.setAmount(bonusCredits);
        tx.setDescription("Plan upgraded to " + plan.toUpperCase() + " (Includes bonus credits)");
        creditTransactionRepository.save(tx);

        return ResponseEntity.ok(Map.of(
                "message", "Plan upgraded to " + plan.toUpperCase() + " successfully!",
                "plan", org.getSubscriptionPlan(),
                "newBalance", org.getCreditsBalance()
        ));
    }
}
