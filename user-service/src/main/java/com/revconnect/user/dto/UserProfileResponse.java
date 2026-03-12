package com.revconnect.user.dto;

import com.revconnect.user.entity.UserProfile;
import java.time.LocalDateTime;

public class UserProfileResponse {
    private Long id;
    private String email;
    private String username;
    private String firstName;
    private String lastName;
    private String fullName;
    private String bio;
    private String profilePictureUrl;
    private String location;
    private String website;
    private String role;
    private String displayName;
    private String category;
    private String contactEmail;
    private String contactPhone;
    private String businessAddress;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static UserProfileResponse fromEntity(UserProfile p) {
        UserProfileResponse r = new UserProfileResponse();
        r.id = p.getId();
        r.email = p.getEmail();
        r.username = p.getUsername();
        r.firstName = p.getFirstName();
        r.lastName = p.getLastName();
        r.fullName = (p.getFirstName() != null ? p.getFirstName() : "") + " " + (p.getLastName() != null ? p.getLastName() : "");
        r.bio = p.getBio();
        r.profilePictureUrl = p.getProfilePictureUrl();
        r.location = p.getLocation();
        r.website = p.getWebsite();
        r.role = p.getRole();
        r.displayName = p.getDisplayName();
        r.category = p.getCategory();
        r.contactEmail = p.getContactEmail();
        r.contactPhone = p.getContactPhone();
        r.businessAddress = p.getBusinessAddress();
        r.createdAt = p.getCreatedAt();
        r.updatedAt = p.getUpdatedAt();
        return r;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getUsername() { return username; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getFullName() { return fullName; }
    public String getBio() { return bio; }
    public String getProfilePictureUrl() { return profilePictureUrl; }
    public String getLocation() { return location; }
    public String getWebsite() { return website; }
    public String getRole() { return role; }
    public String getDisplayName() { return displayName; }
    public String getCategory() { return category; }
    public String getContactEmail() { return contactEmail; }
    public String getContactPhone() { return contactPhone; }
    public String getBusinessAddress() { return businessAddress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
