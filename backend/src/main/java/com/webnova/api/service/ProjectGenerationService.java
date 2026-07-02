package com.webnova.api.service;

import com.webnova.api.model.CreditTransaction;
import com.webnova.api.model.Organization;
import com.webnova.api.model.Project;
import com.webnova.api.repository.CreditTransactionRepository;
import com.webnova.api.repository.OrganizationRepository;
import com.webnova.api.repository.ProjectRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ProjectGenerationService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final CreditTransactionRepository creditTransactionRepository;

    public ProjectGenerationService(ProjectRepository projectRepository,
                                    OrganizationRepository organizationRepository,
                                    CreditTransactionRepository creditTransactionRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
        this.creditTransactionRepository = creditTransactionRepository;
    }

    @Transactional
    public Project initProject(Organization org, String prompt, String projectType, String name) {
        // 1. Check Credits
        int cost = projectType.equalsIgnoreCase("FULLSTACK") ? 30 : 15;
        if (org.getCreditsBalance() < cost) {
            throw new IllegalArgumentException("Insufficient credits balance! Please upgrade your plan or buy more credits.");
        }

        // 2. Deduct Credits
        org.setCreditsBalance(org.getCreditsBalance() - cost);
        organizationRepository.save(org);

        CreditTransaction transaction = new CreditTransaction();
        transaction.setId(UUID.randomUUID().toString());
        transaction.setOrganization(org);
        transaction.setAmount(-cost);
        transaction.setDescription("Generation cost for project: " + name);
        creditTransactionRepository.save(transaction);

        // 3. Create Project Record (Generating State)
        Project project = new Project();
        project.setId(UUID.randomUUID().toString());
        project.setName(name);
        project.setOrganization(org);
        project.setPrompt(prompt);
        project.setProjectType(projectType.toUpperCase());
        project.setStatus("GENERATING");
        project.setEditorLayoutJson("{}");
        project.setDatabaseSchemaJson("[]");

        return projectRepository.save(project);
    }

    @Async
    public void generateProjectAsync(String projectId) {
        try {
            // Simulate generation latency (2-3 seconds for responsive developer feedback)
            Thread.sleep(2500);

            Project project = projectRepository.findById(projectId).orElse(null);
            if (project == null) return;

            String prompt = project.getPrompt().toLowerCase(Locale.ROOT);
            String projectType = project.getProjectType();

            String layoutJson;
            String schemaJson;

            // Agent Orchestration Mock
            if (prompt.contains("restaurant")) {
                layoutJson = getRestaurantLayout();
                schemaJson = getRestaurantSchema();
            } else if (prompt.contains("crm") || prompt.contains("dentist") || prompt.contains("customer")) {
                layoutJson = getDentistCrmLayout();
                schemaJson = getDentistCrmSchema();
            } else if (prompt.contains("airbnb") || prompt.contains("booking") || prompt.contains("hotel")) {
                layoutJson = getAirbnbLayout();
                schemaJson = getAirbnbSchema();
            } else {
                // Default generic visual layout based on prompt
                layoutJson = getGenericLayout(project.getName(), prompt);
                schemaJson = getGenericSchema(projectType);
            }

            project.setEditorLayoutJson(layoutJson);
            project.setDatabaseSchemaJson(schemaJson);
            project.setStatus("DEPLOYED");
            project.setDeploymentUrl("https://webnova-app-" + project.getId().substring(0, 8) + ".vercel.app");
            project.setRepositoryUrl("https://github.com/webnova-deployments/app-" + project.getId().substring(0, 8));

            projectRepository.save(project);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    // High Fidelity Templates
    private String getRestaurantLayout() {
        return """
        {
          "theme": {
            "primaryColor": "#D97706",
            "secondaryColor": "#1E293B",
            "fontFamily": "Playfair Display, sans-serif"
          },
          "pages": [
            {
              "name": "Home",
              "slug": "/",
              "sections": [
                {
                  "id": "nav-1",
                  "type": "Navbar",
                  "props": { "brand": "Bella Italia", "links": ["Home", "Menu", "About", "Reservations", "Contact"] }
                },
                {
                  "id": "hero-1",
                  "type": "Hero",
                  "props": {
                    "title": "Experience Authenic Italian Dining",
                    "subtitle": "Fresh ingredients, hand-tossed pizzas, and traditional recipes crafted with love since 1994.",
                    "ctaText": "Book a Table",
                    "ctaLink": "#reservations",
                    "bgGradient": "from-amber-900 to-amber-950",
                    "imageUrl": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600&auto=format&fit=crop&q=80"
                  }
                },
                {
                  "id": "features-1",
                  "type": "Features",
                  "props": {
                    "title": "Why Dine With Us?",
                    "items": [
                      {"title": "Wood-Fired Pizza", "desc": "Bake in custom lava ovens for absolute crust perfection."},
                      {"title": "Organic Ingredients", "desc": "Imported directly from Naples and sourced from local farms."},
                      {"title": "Premium Wine Pairings", "desc": "Selected vintages by certified sommeliers to match every course."}
                    ]
                  }
                },
                {
                  "id": "menu-1",
                  "type": "Portfolio",
                  "props": {
                    "title": "Chef's Signature Dishes",
                    "items": [
                      {"title": "Truffle Tagliatelle", "desc": "Fresh pasta, black truffle paste, parmigiano reggiano.", "image": "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80"},
                      {"title": "Margherita D.O.C.", "desc": "San Marzano tomatoes, fresh buffalo mozzarella, basil.", "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80"},
                      {"title": "Classic Tiramisu", "desc": "Mascarpone, espresso-soaked ladyfingers, cocoa dust.", "image": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&auto=format&fit=crop&q=80"}
                    ]
                  }
                },
                {
                  "id": "testimonials-1",
                  "type": "Testimonials",
                  "props": {
                    "title": "Loved by Food Critics",
                    "testimonials": [
                      {"name": "Elena R.", "quote": "The pasta tasted exactly like the one I had in Florence. Unbelievable atmosphere!", "role": "Michelin Guide Reviewer"},
                      {"name": "Marcus K.", "quote": "Woodfired pizzas are crispy, thin, and full of flavor. The wine pairings were spot-on.", "role": "Local Foodie"}
                    ]
                  }
                },
                {
                  "id": "reservations",
                  "type": "Form",
                  "props": {
                    "title": "Reserve Your Table",
                    "fields": [
                      {"label": "Full Name", "type": "text", "placeholder": "John Doe"},
                      {"label": "Guests Count", "type": "number", "placeholder": "2"},
                      {"label": "Date & Time", "type": "datetime-local", "placeholder": ""},
                      {"label": "Special Requests", "type": "textarea", "placeholder": "Allergies, seating preference..."}
                    ],
                    "buttonText": "Confirm Reservation"
                  }
                },
                {
                  "id": "footer-1",
                  "type": "Footer",
                  "props": { "copyright": "© 2026 Bella Italia. All rights reserved.", "socials": ["Facebook", "Instagram", "Yelp"] }
                }
              ]
            }
          ]
        }
        """;
    }

    private String getRestaurantSchema() {
        return """
        [
          {"table": "reservations", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "customer_name", "type": "VARCHAR(100)", "key": ""},
            {"name": "guests", "type": "INT", "key": ""},
            {"name": "reservation_time", "type": "DATETIME", "key": ""},
            {"name": "special_requests", "type": "TEXT", "key": ""},
            {"name": "created_at", "type": "TIMESTAMP", "key": ""}
          ]},
          {"table": "menu_items", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "name", "type": "VARCHAR(100)", "key": ""},
            {"name": "description", "type": "TEXT", "key": ""},
            {"name": "price", "type": "DECIMAL(10,2)", "key": ""},
            {"name": "category", "type": "VARCHAR(50)", "key": ""},
            {"name": "image_url", "type": "VARCHAR(255)", "key": ""}
          ]}
        ]
        """;
    }

    private String getDentistCrmLayout() {
        return """
        {
          "theme": {
            "primaryColor": "#0891B2",
            "secondaryColor": "#0F172A",
            "fontFamily": "Inter, sans-serif"
          },
          "pages": [
            {
              "name": "Dashboard",
              "slug": "/",
              "sections": [
                {
                  "id": "nav-1",
                  "type": "Navbar",
                  "props": { "brand": "Apex Dental CRM", "links": ["Dashboard", "Patients", "Appointments", "Billing", "Settings"] }
                },
                {
                  "id": "stats-1",
                  "type": "Statistics",
                  "props": {
                    "title": "Clinic Overview Today",
                    "metrics": [
                      {"label": "Scheduled Patients", "value": "18 Patients", "change": "+12% vs yesterday"},
                      {"label": "Active Treatments", "value": "45 Cases", "change": "+5% this week"},
                      {"label": "Expected Revenue", "value": "$4,200", "change": "+18% target achieved"}
                    ]
                  }
                },
                {
                  "id": "crm-appts",
                  "type": "Portfolio",
                  "props": {
                    "title": "Upcoming Patient Appointments",
                    "items": [
                      {"title": "Sarah Jenkins - Root Canal", "desc": "Time: 09:00 AM | Room 2. Assigned Dentist: Dr. Miller. Status: Checked-in."},
                      {"title": "Richard Cole - Teeth Whitening", "desc": "Time: 10:30 AM | Room 1. Assigned Hygienist: Alice. Status: Confirmed."},
                      {"title": "Emily Vance - Dental Implant Consultation", "desc": "Time: 01:00 PM | Room 4. Assigned Dentist: Dr. Miller. Status: Pending."}
                    ]
                  }
                },
                {
                  "id": "patient-form",
                  "type": "Form",
                  "props": {
                    "title": "Register New Patient Record",
                    "fields": [
                      {"label": "Patient Name", "type": "text", "placeholder": "Jane Doe"},
                      {"label": "Date of Birth", "type": "date", "placeholder": ""},
                      {"label": "Phone Number", "type": "tel", "placeholder": "(555) 123-4567"},
                      {"label": "Insurance Provider", "type": "text", "placeholder": "Aetna Dental"},
                      {"label": "Medical Notes", "type": "textarea", "placeholder": "Allergies, high blood pressure..."}
                    ],
                    "buttonText": "Save Patient Profile"
                  }
                },
                {
                  "id": "footer-1",
                  "type": "Footer",
                  "props": { "copyright": "© 2026 Apex Dental System. HIPAA Compliant Security Configured.", "socials": [] }
                }
              ]
            }
          ]
        }
        """;
    }

    private String getDentistCrmSchema() {
        return """
        [
          {"table": "patients", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "full_name", "type": "VARCHAR(100)", "key": ""},
            {"name": "dob", "type": "DATE", "key": ""},
            {"name": "phone", "type": "VARCHAR(20)", "key": ""},
            {"name": "insurance_carrier", "type": "VARCHAR(100)", "key": ""},
            {"name": "medical_history", "type": "TEXT", "key": ""}
          ]},
          {"table": "appointments", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "patient_id", "type": "VARCHAR(50)", "key": "FOREIGN KEY REFERENCES patients(id)"},
            {"name": "treatment_type", "type": "VARCHAR(100)", "key": ""},
            {"name": "appointment_time", "type": "DATETIME", "key": ""},
            {"name": "room_number", "type": "INT", "key": ""},
            {"name": "status", "type": "VARCHAR(30)", "key": ""}
          ]}
        ]
        """;
    }

    private String getAirbnbLayout() {
        return """
        {
          "theme": {
            "primaryColor": "#FF385C",
            "secondaryColor": "#222222",
            "fontFamily": "Outfit, sans-serif"
          },
          "pages": [
            {
              "name": "Explore Properties",
              "slug": "/",
              "sections": [
                {
                  "id": "nav-1",
                  "type": "Navbar",
                  "props": { "brand": "Haven Rentals", "links": ["Become a Host", "Stays", "Experiences", "Log In", "Sign Up"] }
                },
                {
                  "id": "hero-1",
                  "type": "Hero",
                  "props": {
                    "title": "Find Homes for Your Next Vacation",
                    "subtitle": "Discover luxury cabins, beachside villas, and unique domes in over 45 countries.",
                    "ctaText": "Explore Near You",
                    "ctaLink": "#properties",
                    "bgGradient": "from-rose-900 to-rose-950",
                    "imageUrl": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1600&auto=format&fit=crop&q=80"
                  }
                },
                {
                  "id": "properties",
                  "type": "Portfolio",
                  "props": {
                    "title": "Trending Stays Worldwide",
                    "items": [
                      {"title": "A-Frame Forest Cabin", "desc": "$145 / night • Oregon, USA. 4.98 Rating. Heated tub, fireplace.", "image": "https://images.unsplash.com/photo-1508333706533-1ab43ecb1606?w=600&auto=format&fit=crop&q=80"},
                      {"title": "Oceanfront Luxury Villa", "desc": "$380 / night • Santorini, Greece. 4.95 Rating. Private pool, ocean view.", "image": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop&q=80"},
                      {"title": "Glass Dome Under Northern Lights", "desc": "$250 / night • Tromsø, Norway. 5.0 Rating. Clear night viewing, heated floors.", "image": "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600&auto=format&fit=crop&q=80"}
                    ]
                  }
                },
                {
                  "id": "testimonials-1",
                  "type": "Testimonials",
                  "props": {
                    "title": "What Guests Are Saying",
                    "testimonials": [
                      {"name": "Clara J.", "quote": "The glass dome was breathtaking. We watched the northern lights from bed. 10/10 stay!", "role": "Stays Enthusiast"},
                      {"name": "Arthur G.", "quote": "Santorini villa had the best sunset views in town. Booking through Haven was effortless.", "role": "Travel Blogger"}
                    ]
                  }
                },
                {
                  "id": "host-cta",
                  "type": "Features",
                  "props": {
                    "title": "Host with Haven",
                    "items": [
                      {"title": "Earn Passive Revenue", "desc": "Rent your unused property to verified, respectful travelers."},
                      {"title": "Host Guarantee Insurance", "desc": "Up to $1,000,000 damage protection included automatically."},
                      {"title": "Flexible Calendars", "desc": "Control exactly when you host, set your pricing, and block off private dates."}
                ]
                  }
                },
                {
                  "id": "footer-1",
                  "type": "Footer",
                  "props": { "copyright": "© 2026 Haven Rentals. Designed with Webnova AI.", "socials": ["Twitter", "Instagram", "YouTube"] }
                }
              ]
            }
          ]
        }
        """;
    }

    private String getAirbnbSchema() {
        return """
        [
          {"table": "listings", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "title", "type": "VARCHAR(150)", "key": ""},
            {"name": "description", "type": "TEXT", "key": ""},
            {"name": "price_per_night", "type": "DECIMAL(10,2)", "key": ""},
            {"name": "location", "type": "VARCHAR(100)", "key": ""},
            {"name": "rating", "type": "DECIMAL(3,2)", "key": ""},
            {"name": "image_url", "type": "VARCHAR(255)", "key": ""}
          ]},
          {"table": "bookings", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "listing_id", "type": "VARCHAR(50)", "key": "FOREIGN KEY REFERENCES listings(id)"},
            {"name": "check_in", "type": "DATE", "key": ""},
            {"name": "check_out", "type": "DATE", "key": ""},
            {"name": "total_price", "type": "DECIMAL(10,2)", "key": ""},
            {"name": "guest_email", "type": "VARCHAR(100)", "key": ""}
          ]}
        ]
        """;
    }

    private String getGenericLayout(String name, String prompt) {
        String primaryColor = "#4F46E5"; // Indigo
        return String.format("""
        {
          "theme": {
            "primaryColor": "%s",
            "secondaryColor": "#111827",
            "fontFamily": "Outfit, sans-serif"
          },
          "pages": [
            {
              "name": "Home",
              "slug": "/",
              "sections": [
                {
                  "id": "nav-1",
                  "type": "Navbar",
                  "props": { "brand": "%s", "links": ["Home", "Features", "Pricing", "Contact"] }
                },
                {
                  "id": "hero-1",
                  "type": "Hero",
                  "props": {
                    "title": "Welcome to %s",
                    "subtitle": "Generated based on your prompt: \\"%s\\"",
                    "ctaText": "Get Started",
                    "ctaLink": "#features",
                    "bgGradient": "from-slate-900 to-slate-950",
                    "imageUrl": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80"
                  }
                },
                {
                  "id": "features-1",
                  "type": "Features",
                  "props": {
                    "title": "Tailored Solutions For Your Needs",
                    "items": [
                      {"title": "AI Optimized Design", "desc": "Custom component layout built automatically by software architects."},
                      {"title": "Next.js Architecture", "desc": "Blazing fast speeds, perfect SEO, and automatic responsiveness."},
                      {"title": "Complete Backend", "desc": "Connected endpoints and validation schemas running instantly."}
                    ]
                  }
                },
                {
                  "id": "pricing-1",
                  "type": "Pricing",
                  "props": {
                    "title": "Flexible Pricing Plans",
                    "plans": [
                      {"name": "Starter", "price": "$19", "features": ["1 User License", "Standard Support", "Basic Analytics"]},
                      {"name": "Growth", "price": "$49", "features": ["5 User Licenses", "24/7 Support", "Advanced Analytics", "CRM Connectors"]}
                    ]
                  }
                },
                {
                  "id": "contact-1",
                  "type": "Form",
                  "props": {
                    "title": "Contact Our Sales Team",
                    "fields": [
                      {"label": "Name", "type": "text", "placeholder": "Jane Doe"},
                      {"label": "Email", "type": "email", "placeholder": "jane@company.com"},
                      {"label": "Message", "type": "textarea", "placeholder": "Write your query here..."}
                    ],
                    "buttonText": "Submit Query"
                  }
                },
                {
                  "id": "footer-1",
                  "type": "Footer",
                  "props": { "copyright": "© 2026 %s. Created with Webnova AI.", "socials": ["Twitter", "LinkedIn"] }
                }
              ]
            }
          ]
        }
        """, primaryColor, name, name, prompt.replace("\"", "\\\""), name);
    }

    private String getGenericSchema(String type) {
        if (!type.equalsIgnoreCase("FULLSTACK")) {
            return "[]";
        }
        return """
        [
          {"table": "leads", "columns": [
            {"name": "id", "type": "VARCHAR(50)", "key": "PRIMARY KEY"},
            {"name": "name", "type": "VARCHAR(100)", "key": ""},
            {"name": "email", "type": "VARCHAR(100)", "key": ""},
            {"name": "message", "type": "TEXT", "key": ""},
            {"name": "created_at", "type": "TIMESTAMP", "key": ""}
          ]}
        ]
        """;
    }
}
