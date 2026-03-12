package com.revconnect.user.service;

import com.revconnect.user.dto.*;
import com.revconnect.user.entity.UserProfile;
import com.revconnect.user.repository.UserProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserProfileService {

    private static final Logger log = LoggerFactory.getLogger(UserProfileService.class);
    private final UserProfileRepository userProfileRepository;

    public UserProfileService(UserProfileRepository userProfileRepository) {
        this.userProfileRepository = userProfileRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(String email) {
        UserProfile profile = userProfileRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User profile not found for email: " + email));
        return UserProfileResponse.fromEntity(profile);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfileById(Long userId) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return UserProfileResponse.fromEntity(profile);
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getUserById(Long userId) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return UserSummaryResponse.fromEntity(profile);
    }

    @Transactional
    public UserSummaryResponse syncUser(SyncUserRequest request) {
        UserProfile profile = userProfileRepository.findById(request.getId())
                .orElse(new UserProfile());

        profile.setId(request.getId());
        profile.setEmail(request.getEmail());
        profile.setUsername(request.getUsername());
        if (request.getFirstName() != null) profile.setFirstName(request.getFirstName());
        if (request.getLastName() != null) profile.setLastName(request.getLastName());
        if (request.getRole() != null) profile.setRole(request.getRole());

        UserProfile savedProfile = userProfileRepository.save(profile);
        log.info("User synced: userId={}, username={}, role={}", savedProfile.getId(), savedProfile.getUsername(), savedProfile.getRole());
        return UserSummaryResponse.fromEntity(savedProfile);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UserProfileRequest request) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        if (request.getFirstName() != null) profile.setFirstName(request.getFirstName());
        if (request.getLastName() != null) profile.setLastName(request.getLastName());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getProfilePictureUrl() != null) profile.setProfilePictureUrl(request.getProfilePictureUrl());
        if (request.getLocation() != null) profile.setLocation(request.getLocation());
        if (request.getWebsite() != null) profile.setWebsite(request.getWebsite());
        if (request.getDisplayName() != null) profile.setDisplayName(request.getDisplayName());
        if (request.getCategory() != null) profile.setCategory(request.getCategory());
        if (request.getContactEmail() != null) profile.setContactEmail(request.getContactEmail());
        if (request.getContactPhone() != null) profile.setContactPhone(request.getContactPhone());
        if (request.getBusinessAddress() != null) profile.setBusinessAddress(request.getBusinessAddress());

        return UserProfileResponse.fromEntity(userProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> getAllUsers() {
        return userProfileRepository.findAll().stream()
                .map(UserSummaryResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> searchUsers(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getAllUsers();
        }
        return userProfileRepository.searchUsers(query).stream()
                .map(UserSummaryResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
