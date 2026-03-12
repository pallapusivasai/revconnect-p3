package com.revconnect.user.dto;

import com.revconnect.user.entity.UserProfile;

public class UserSummaryResponse {
    private Long id;
    private String email;
    private String username;
    private String firstName;
    private String lastName;
    private String fullName;
    private String profilePictureUrl;
    private String role;
    private String bio;

    public static UserSummaryResponse fromEntity(UserProfile p) {
        UserSummaryResponse r = new UserSummaryResponse();
        r.id = p.getId();
        r.email = p.getEmail();
        r.username = p.getUsername();
        r.firstName = p.getFirstName();
        r.lastName = p.getLastName();
        r.fullName = trim((p.getFirstName() != null ? p.getFirstName() : "") + " " + (p.getLastName() != null ? p.getLastName() : ""));
        r.profilePictureUrl = p.getProfilePictureUrl();
        r.role = p.getRole();
        r.bio = p.getBio();
        return r;
    }

    private static String trim(String s) { return s == null ? "" : s.trim(); }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getUsername() { return username; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getFullName() { return fullName; }
    public String getProfilePictureUrl() { return profilePictureUrl; }
    public String getRole() { return role; }
    public String getBio() { return bio; }
}
