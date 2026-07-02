package com.webnova.api.dto;

public class AuthResponse {
    private String token;
    private String userId;
    private String email;
    private String role;
    private String firstName;
    private String lastName;
    private String organizationId;
    private String organizationName;
    private String organizationSlug;
    private Integer creditsBalance;

    public AuthResponse(String token, String userId, String email, String role, String firstName, String lastName,
                        String organizationId, String organizationName, String organizationSlug, Integer creditsBalance) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.firstName = firstName;
        this.lastName = lastName;
        this.organizationId = organizationId;
        this.organizationName = organizationName;
        this.organizationSlug = organizationSlug;
        this.creditsBalance = creditsBalance;
    }

    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getOrganizationSlug() { return organizationSlug; }
    public void setOrganizationSlug(String organizationSlug) { this.organizationSlug = organizationSlug; }

    public Integer getCreditsBalance() { return creditsBalance; }
    public void setCreditsBalance(Integer creditsBalance) { this.creditsBalance = creditsBalance; }
}
