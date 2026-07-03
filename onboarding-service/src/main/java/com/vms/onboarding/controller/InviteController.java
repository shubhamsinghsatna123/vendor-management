package com.vms.onboarding.controller;

import com.vms.onboarding.dto.AcceptInviteRequest;
import com.vms.onboarding.dto.InviteRequest;
import com.vms.onboarding.dto.InviteResponse;
import com.vms.onboarding.service.InviteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/onboarding")
@RequiredArgsConstructor
@Slf4j
@SecurityRequirement(name = "bearerAuth")
public class InviteController {

    private final InviteService inviteService;

    @PostMapping("/invites")
    @Operation(summary = "Create a new invitation", description = "Create an invitation for a new user. Requires appropriate permissions based on inviter's role.")
    public ResponseEntity<InviteResponse> createInvite(
            @Valid @RequestBody InviteRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        // Extract role from UserDetails (will be populated by JWT)
        String role = userDetails.getAuthorities().stream()
                .findFirst()
                .map(authority -> authority.getAuthority())
                .orElse("USER");

        InviteResponse response = inviteService.createInvite(request, userDetails.getUsername(), role);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/invites/accept")
    @Operation(summary = "Accept an invitation", description = "Accept an invitation and create user account. No authentication required.")
    public ResponseEntity<InviteResponse> acceptInvite(@Valid @RequestBody AcceptInviteRequest request) {
        InviteResponse response = inviteService.acceptInvite(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/invites/{token}")
    @Operation(summary = "Get invitation details", description = "Get invitation details by token. No authentication required.")
    public ResponseEntity<InviteResponse> getInviteByToken(@PathVariable String token) {
        InviteResponse response = inviteService.getInviteByToken(token);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/invites/organization/{organizationId}")
    @Operation(summary = "Get invitations by organization", description = "Get all invitations for a specific organization.")
    public ResponseEntity<List<InviteResponse>> getInvitesByOrganization(@PathVariable String organizationId) {
        List<InviteResponse> responses = inviteService.getInvitesByOrganization(organizationId);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/invites/my-invites")
    @Operation(summary = "Get my invitations", description = "Get all invitations created by the current user.")
    public ResponseEntity<List<InviteResponse>> getMyInvites(@AuthenticationPrincipal UserDetails userDetails) {
        List<InviteResponse> responses = inviteService.getInvitesByInviter(userDetails.getUsername());
        return ResponseEntity.ok(responses);
    }

    @PostMapping("/invites/{inviteId}/revoke")
    @Operation(summary = "Revoke an invitation", description = "Revoke a pending invitation.")
    public ResponseEntity<Void> revokeInvite(@PathVariable Long inviteId) {
        inviteService.revokeInvite(inviteId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/invites/cleanup-expired")
    @Operation(summary = "Clean up expired invitations", description = "Mark all expired pending invitations as expired. Admin only.")
    public ResponseEntity<Void> cleanupExpiredInvites() {
        inviteService.cleanupExpiredInvites();
        return ResponseEntity.ok().build();
    }
}
