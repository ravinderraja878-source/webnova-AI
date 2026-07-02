package com.webnova.api.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @Column(length = 50)
    private String id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String prompt;

    @Column(name = "project_type", nullable = false, length = 50)
    private String projectType; // WEBSITE, FULLSTACK

    @Lob
    @Column(name = "editor_layout_json", columnDefinition = "LONGTEXT")
    private String editorLayoutJson; // Contains JSON representation of current visual components

    @Column(name = "database_schema_json", columnDefinition = "TEXT")
    private String databaseSchemaJson; // Generated DB schemas metadata

    @Column(name = "deployment_url", length = 255)
    private String deploymentUrl;

    @Column(name = "repository_url", length = 255)
    private String repositoryUrl;

    @Column(length = 50)
    private String status = "GENERATING"; // GENERATING, ACTIVE, ERROR, DEPLOYED

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Project() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Organization getOrganization() { return organization; }
    public void setOrganization(Organization organization) { this.organization = organization; }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }

    public String getProjectType() { return projectType; }
    public void setProjectType(String projectType) { this.projectType = projectType; }

    public String getEditorLayoutJson() { return editorLayoutJson; }
    public void setEditorLayoutJson(String editorLayoutJson) { this.editorLayoutJson = editorLayoutJson; }

    public String getDatabaseSchemaJson() { return databaseSchemaJson; }
    public void setDatabaseSchemaJson(String databaseSchemaJson) { this.databaseSchemaJson = databaseSchemaJson; }

    public String getDeploymentUrl() { return deploymentUrl; }
    public void setDeploymentUrl(String deploymentUrl) { this.deploymentUrl = deploymentUrl; }

    public String getRepositoryUrl() { return repositoryUrl; }
    public void setRepositoryUrl(String repositoryUrl) { this.repositoryUrl = repositoryUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
