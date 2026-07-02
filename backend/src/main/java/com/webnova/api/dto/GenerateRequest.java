package com.webnova.api.dto;

import jakarta.validation.constraints.NotBlank;

public class GenerateRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String prompt;

    @NotBlank
    private String projectType; // WEBSITE, FULLSTACK

    // Getters and Setters
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }

    public String getProjectType() { return projectType; }
    public void setProjectType(String projectType) { this.projectType = projectType; }
}
