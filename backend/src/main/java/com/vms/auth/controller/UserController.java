package com.vms.auth.controller;

import com.vms.auth.dto.ChangePasswordRequest;
import com.vms.auth.dto.MessageResponse;
import com.vms.auth.dto.UserResponse;
import com.vms.auth.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized"));
        }
        try {
            UserResponse profile = userService.getUserProfile(userDetails.getUsername());
            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized"));
        }
        try {
            userService.changePassword(userDetails.getUsername(), request);
            return ResponseEntity.ok(new MessageResponse("Password has been changed successfully."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getUsers(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String role) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized"));
        }
        try {
            String loggedInRole = userDetails.getAuthorities().stream()
                    .map(a -> a.getAuthority())
                    .filter(a -> a.startsWith("ROLE_"))
                    .map(a -> a.replace("ROLE_", ""))
                    .findFirst()
                    .orElse("");

            String roleFilter = (role != null) ? role.toUpperCase() : "RECRUITER";

            if ("VENDOR_ADMIN".equals(loggedInRole)) {
                if (!"RECRUITER".equals(roleFilter)) {
                    return ResponseEntity.status(403).body(new MessageResponse("Vendor Admin can only access Recruiter profiles."));
                }
            } else if ("CLIENT_ADMIN".equals(loggedInRole)) {
                if (!"CLIENT_USER".equals(roleFilter)) {
                    return ResponseEntity.status(403).body(new MessageResponse("Client Admin can only access Client User profiles."));
                }
            } else if (!"SUPER_ADMIN".equals(loggedInRole) && !"ADMIN".equals(loggedInRole)) {
                return ResponseEntity.status(403).body(new MessageResponse("Access denied: You do not have permission to view user lists."));
            }

            return ResponseEntity.ok(userService.getUsersByRole(roleFilter));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/count")
    public ResponseEntity<?> getUserCount(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String role) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized"));
        }
        try {
            String loggedInRole = userDetails.getAuthorities().stream()
                    .map(a -> a.getAuthority())
                    .filter(a -> a.startsWith("ROLE_"))
                    .map(a -> a.replace("ROLE_", ""))
                    .findFirst()
                    .orElse("");

            String roleFilter = (role != null && !role.isBlank()) ? role.toUpperCase() : null;

            if ("VENDOR_ADMIN".equals(loggedInRole)) {
                if (roleFilter != null && !"RECRUITER".equals(roleFilter)) {
                    return ResponseEntity.status(403).body(new MessageResponse("Vendor Admin can only access Recruiter count."));
                }
                roleFilter = "RECRUITER";
            } else if ("CLIENT_ADMIN".equals(loggedInRole)) {
                if (roleFilter != null && !"CLIENT_USER".equals(roleFilter)) {
                    return ResponseEntity.status(403).body(new MessageResponse("Client Admin can only access Client User count."));
                }
                roleFilter = "CLIENT_USER";
            } else if (!"SUPER_ADMIN".equals(loggedInRole) && !"ADMIN".equals(loggedInRole)) {
                return ResponseEntity.status(403).body(new MessageResponse("Access denied: You do not have permission to view user counts."));
            }

            long count;
            if (roleFilter != null) {
                count = userService.getUserCountByRole(roleFilter);
            } else {
                count = userService.getTotalUserCount();
            }
            return ResponseEntity.ok(java.util.Map.of("count", count));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
