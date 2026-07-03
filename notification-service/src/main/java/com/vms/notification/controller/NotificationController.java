package com.vms.notification.controller;

import com.vms.notification.dto.ApiResponse;
import com.vms.notification.dto.NotificationRequest;
import com.vms.notification.entity.Notification;
import com.vms.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getUserNotifications(
            @AuthenticationPrincipal UserDetails principal) {
        log.info("Request received to fetch notifications for user: {}", principal.getUsername());
        List<Notification> notifs = notificationService.getNotificationsForUser(principal.getUsername());
        ApiResponse<List<Notification>> response = ApiResponse.<List<Notification>>builder()
                .success(true)
                .message("Notification alerts retrieved successfully.")
                .data(notifs)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal UserDetails principal) {
        long count = notificationService.getUnreadCount(principal.getUsername());
        ApiResponse<Long> response = ApiResponse.<Long>builder()
                .success(true)
                .message("Unread notification count retrieved successfully.")
                .data(count)
                .build();
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @PathVariable Long id) {
        notificationService.markAsRead(id);
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("Notification marked as read successfully.")
                .build();
        return ResponseEntity.ok(response);
    }

    @PostMapping("/mark-all-read")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @AuthenticationPrincipal UserDetails principal) {
        notificationService.markAllAsRead(principal.getUsername());
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("All notifications marked as read.")
                .build();
        return ResponseEntity.ok(response);
    }

    // Endpoint for downstream microservices to create notifications (internal communication)
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> createNotification(
            @Validated @RequestBody NotificationRequest request) {
        log.info("Request received to create notification for user: {}", request.getUsername());
        notificationService.createNotification(request.getUsername(), request.getTitle(), request.getMessage());
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("Notification created successfully.")
                .build();
        return ResponseEntity.ok(response);
    }
}
