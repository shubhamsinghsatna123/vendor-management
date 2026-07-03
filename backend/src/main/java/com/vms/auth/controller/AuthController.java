package com.vms.auth.controller;

import com.vms.auth.dto.*;
import com.vms.auth.service.PasswordResetService;
import com.vms.auth.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final PasswordResetService passwordResetService;

    public AuthController(UserService userService, PasswordResetService passwordResetService) {
        this.userService = userService;
        this.passwordResetService = passwordResetService;
    }

    // Public registration disabled - using invite-based onboarding system
    // Exception: Super Admin bootstrap (one-time setup only)
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request,
                                      @RequestParam(defaultValue = "false") boolean force) {
        // Only allow SUPER_ADMIN registration for initial system setup
        if (!"SUPER_ADMIN".equalsIgnoreCase(request.getRole())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Public registration is disabled. Please use the invite-based onboarding system."));
        }

        if (request.getPassword() == null || request.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Password is required"));
        }
        if (request.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(new MessageResponse("Password must be at least 6 characters"));
        }
        try {
            UserResponse response = userService.register(request, force);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = userService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Invalid credentials: " + e.getMessage()));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@Valid @RequestBody TokenRefreshRequest request) {
        try {
            TokenRefreshResponse response = userService.refreshToken(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        try {
            passwordResetService.generateResetToken(request.getEmail());
            return ResponseEntity.ok(new MessageResponse("Password reset email sent. If you did not receive it, please check the server logs for the generated reset URL."));
        } catch (Exception e) {
            return ResponseEntity.ok(new MessageResponse("Password reset email sent. If you did not receive it, please check the server logs for the generated reset URL."));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        try {
            passwordResetService.resetPassword(request.getToken(), request.getNewPassword());
            return ResponseEntity.ok(new MessageResponse("Password has been reset successfully. You can now login."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/users/create-from-invite")
    public ResponseEntity<?> createUserFromInvite(@Valid @RequestBody RegisterRequest request) {
        try {
            UserResponse response = userService.createUserFromInvite(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/users")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLIENT_ADMIN', 'VENDOR_ADMIN')")
    public ResponseEntity<?> createUser(@Valid @RequestBody RegisterRequest request,
                                        @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails currentUser) {
        try {
            // Get user role of the creator — filter only ROLE_* authorities (ignore permission strings like OP_CREATE_JOB)
            String creatorRole = currentUser.getAuthorities().stream()
                    .map(a -> a.getAuthority())
                    .filter(a -> a.startsWith("ROLE_"))
                    .map(a -> a.replace("ROLE_", ""))
                    .findFirst()
                    .orElse("");

            String targetRole = request.getRole().toUpperCase();

            // Enforce hierarchical role creation rules
            if ("SUPER_ADMIN".equalsIgnoreCase(creatorRole)) {
                // Super Admin can create: ADMIN, CLIENT_ADMIN, VENDOR_ADMIN, RECRUITER
                if (!"ADMIN".equals(targetRole) && !"CLIENT_ADMIN".equals(targetRole) && !"VENDOR_ADMIN".equals(targetRole) && !"RECRUITER".equals(targetRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("Super Admin can only create Admin, Client Admin, Vendor Admin, or Recruiter accounts."));
                }
            } else if ("ADMIN".equalsIgnoreCase(creatorRole)) {
                // Admin can create: CLIENT_ADMIN, VENDOR_ADMIN, RECRUITER
                if (!"CLIENT_ADMIN".equals(targetRole) && !"VENDOR_ADMIN".equals(targetRole) && !"RECRUITER".equals(targetRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("Admin can only create Client Admin, Vendor Admin, or Recruiter accounts."));
                }
            } else if ("CLIENT_ADMIN".equalsIgnoreCase(creatorRole)) {
                // Client Admin can create: CLIENT_USER
                if (!"CLIENT_USER".equals(targetRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("Client Admin can only create Client User accounts."));
                }
            } else if ("VENDOR_ADMIN".equalsIgnoreCase(creatorRole)) {
                // Vendor Admin can create: RECRUITER
                if (!"RECRUITER".equals(targetRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("Vendor Admin can only create Recruiter accounts."));
                }
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new MessageResponse("Unauthorized to provision accounts."));
            }

            UserResponse response = userService.createUser(request, currentUser.getUsername());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/setup/status")
    public ResponseEntity<?> checkSuperAdminStatus() {
        boolean exists = userService.superAdminExists();
        return ResponseEntity.ok(java.util.Map.of("exists", exists));
    }
}
