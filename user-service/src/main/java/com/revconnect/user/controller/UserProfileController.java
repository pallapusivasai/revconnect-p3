package com.revconnect.user.controller;

import com.revconnect.user.dto.*;
import com.revconnect.user.service.UserProfileService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserProfileController {

    private static final Logger log = LoggerFactory.getLogger(UserProfileController.class);
    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    /** Get current user's full profile */
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getCurrentUserProfile(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(userProfileService.getProfileById(userId));
    }

    /** Update current user's profile */
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody UserProfileRequest request) {
        log.info("Updating profile for userId={}", userId);
        return ResponseEntity.ok(userProfileService.updateProfile(userId, request));
    }

    /** Get any user by ID */
    @GetMapping("/{userId}")
    public ResponseEntity<UserSummaryResponse> getUserById(@PathVariable Long userId) {
        return ResponseEntity.ok(userProfileService.getUserById(userId));
    }

    /** Sync user from auth-service (internal) */
    @PostMapping("/sync")
    public ResponseEntity<UserSummaryResponse> syncUser(@RequestBody SyncUserRequest request) {
        log.info("Syncing userId={}", request.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(userProfileService.syncUser(request));
    }

    /** Get all users */
    @GetMapping
    public ResponseEntity<List<UserSummaryResponse>> getAllUsers() {
        return ResponseEntity.ok(userProfileService.getAllUsers());
    }

    /** Search users by name or username */
    @GetMapping("/search")
    public ResponseEntity<List<UserSummaryResponse>> searchUsers(
            @RequestParam(required = false, defaultValue = "") String q) {
        return ResponseEntity.ok(userProfileService.searchUsers(q));
    }
}
