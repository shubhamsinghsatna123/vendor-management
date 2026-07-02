package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.entity.Notification;
import com.vms.job.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Notification System Controller", description = "REST APIs for querying and updating user alert logs")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    @Operation(summary = "Get notification alerts history for the logged-in user")
    public ResponseEntity<ApiResponse<List<Notification>>> getUserNotifications(
            @AuthenticationPrincipal UserDetails principal) {
        
        List<Notification> notifs = notificationService.getNotificationsForUser(principal.getUsername());
        ApiResponse<List<Notification>> response = ApiResponse.<List<Notification>>builder()
                .success(true)
                .message("Notification alerts retrieved successfully.")
                .data(notifs)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Get count of unread alerts for the logged-in user")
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
    @Operation(summary = "Mark a specific notification as read")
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
    @Operation(summary = "Mark all notification alerts for the logged-in user as read")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @AuthenticationPrincipal UserDetails principal) {
        
        notificationService.markAllAsRead(principal.getUsername());
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("All notifications marked as read.")
                .build();
        return ResponseEntity.ok(response);
    }
}
