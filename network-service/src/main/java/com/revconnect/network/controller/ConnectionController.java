package com.revconnect.network.controller;

import com.revconnect.network.dto.ConnectionRequest;
import com.revconnect.network.dto.ConnectionResponse;
import com.revconnect.network.service.ConnectionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/network")
public class ConnectionController {

    private static final Logger log = LoggerFactory.getLogger(ConnectionController.class);
    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    /** Send connection request — old endpoint (body) */
    @PostMapping("/connect")
    public ResponseEntity<ConnectionResponse> sendConnectionRequest(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody ConnectionRequest request) {
        log.info("Connection request from userId={} to userId={}", userId, request.getConnectedUserId());
        ConnectionResponse response = connectionService.sendRequest(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Send connection request — new endpoint (path variable, matches frontend) */
    @PostMapping("/connections/request/{targetUserId}")
    public ResponseEntity<ConnectionResponse> sendConnectionRequestByPath(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long targetUserId) {
        log.info("Connection request (path) from userId={} to userId={}", userId, targetUserId);
        ConnectionRequest req = new ConnectionRequest();
        req.setConnectedUserId(targetUserId);
        ConnectionResponse response = connectionService.sendRequest(userId, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/connections/{connectionId}/accept")
    public ResponseEntity<ConnectionResponse> acceptConnectionRequest(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long connectionId) {
        log.info("Accepting connectionId={} by userId={}", connectionId, userId);
        return ResponseEntity.ok(connectionService.acceptRequest(userId, connectionId));
    }

    @PutMapping("/connections/{connectionId}/reject")
    public ResponseEntity<ConnectionResponse> rejectConnectionRequest(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long connectionId) {
        log.info("Rejecting connectionId={} by userId={}", connectionId, userId);
        return ResponseEntity.ok(connectionService.rejectRequest(userId, connectionId));
    }

    /** Delete connection by connection ID */
    @DeleteMapping("/connections/{connectionId}")
    public ResponseEntity<Void> deleteConnection(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long connectionId) {
        log.info("Deleting connectionId={} by userId={}", connectionId, userId);
        connectionService.deleteConnection(userId, connectionId);
        return ResponseEntity.noContent().build();
    }

    /** Delete connection by other user's ID (matches frontend removeConnection) */
    @DeleteMapping("/connections/user/{otherUserId}")
    public ResponseEntity<Void> deleteConnectionByUserId(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long otherUserId) {
        log.info("Removing connection between userId={} and otherUserId={}", userId, otherUserId);
        connectionService.deleteConnectionByUserId(userId, otherUserId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/connections")
    public ResponseEntity<List<ConnectionResponse>> getConnections(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(connectionService.getConnections(userId));
    }

    @GetMapping("/connections/pending")
    public ResponseEntity<List<ConnectionResponse>> getPendingRequests(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(connectionService.getPendingRequests(userId));
    }

    @GetMapping("/connections/sent")
    public ResponseEntity<List<ConnectionResponse>> getSentRequests(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(connectionService.getSentRequests(userId));
    }

    /** Suggested users to connect with (not already connected) */
    @GetMapping("/suggestions")
    public ResponseEntity<List<Map<String, Object>>> getSuggestions(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "20") int limit) {
        List<Map<String, Object>> suggestions = connectionService.getSuggestions(userId, limit);
        return ResponseEntity.ok(suggestions);
    }

    @GetMapping("/check/{otherUserId}")
    public ResponseEntity<Map<String, Object>> checkConnection(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long otherUserId) {
        return ResponseEntity.ok(connectionService.checkConnection(userId, otherUserId));
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getConnectionCount(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(Map.of("count", connectionService.getConnectionCount(userId)));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleConflict(IllegalStateException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
    }
}
