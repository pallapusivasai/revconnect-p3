package com.revconnect.notification.controller;

import com.revconnect.notification.dto.CreateNotificationRequest;
import com.revconnect.notification.dto.NotificationCountResponse;
import com.revconnect.notification.dto.NotificationResponse;
import com.revconnect.notification.service.NotificationService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static final Logger log = LoggerFactory.getLogger(NotificationController.class);
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    /** Internal: Create notification (called by other services) */
    @PostMapping
    public ResponseEntity<NotificationResponse> createNotification(
            @Valid @RequestBody CreateNotificationRequest request) {
        log.info("Creating notification: userId={}, type={}", request.getUserId(), request.getType());
        NotificationResponse response = notificationService.createNotification(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Get all notifications for current user */
    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(
            @RequestHeader("X-User-Id") Long userId) {
        log.debug("Fetching notifications for userId={}", userId);
        return ResponseEntity.ok(notificationService.getNotifications(userId));
    }

    /** Get unread notification count */
    @GetMapping("/count")
    public ResponseEntity<NotificationCountResponse> getUnreadCount(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(notificationService.getUnreadCount(userId));
    }

    /** Mark single notification as read */
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long notificationId,
            @RequestHeader("X-User-Id") Long userId) {
        log.info("Marking notificationId={} as read for userId={}", notificationId, userId);
        return ResponseEntity.ok(notificationService.markAsRead(notificationId, userId));
    }

    /** Mark all notifications as read */
    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            @RequestHeader("X-User-Id") Long userId) {
        log.info("Marking all as read for userId={}", userId);
        notificationService.markAllAsRead(userId);
        return ResponseEntity.noContent().build();
    }

    /** Delete single notification */
    @DeleteMapping("/{notificationId}")
    public ResponseEntity<Void> deleteNotification(
            @PathVariable Long notificationId,
            @RequestHeader("X-User-Id") Long userId) {
        log.info("Deleting notificationId={} for userId={}", notificationId, userId);
        notificationService.deleteNotification(notificationId, userId);
        return ResponseEntity.noContent().build();
    }

    /** Clear ALL notifications for current user */
    @DeleteMapping("/clear-all")
    public ResponseEntity<Void> clearAllNotifications(
            @RequestHeader("X-User-Id") Long userId) {
        log.info("Clearing all notifications for userId={}", userId);
        notificationService.clearAllNotifications(userId);
        return ResponseEntity.noContent().build();
    }
}
