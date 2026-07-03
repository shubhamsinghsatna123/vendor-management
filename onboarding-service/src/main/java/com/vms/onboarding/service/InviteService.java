package com.vms.onboarding.service;

import com.vms.onboarding.dto.AcceptInviteRequest;
import com.vms.onboarding.dto.InviteRequest;
import com.vms.onboarding.dto.InviteResponse;
import com.vms.onboarding.entity.InviteToken;
import com.vms.onboarding.exception.BusinessException;
import com.vms.onboarding.repository.InviteTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class InviteService {

    private final InviteTokenRepository inviteTokenRepository;
    private final NotificationServiceClient notificationServiceClient;

    @Value("${invite.token.expiration:86400000}")
    private long tokenExpirationMillis;

    @Transactional
    public InviteResponse createInvite(InviteRequest request, String invitedBy, String invitedByRole) {
        log.info("Creating invite for email: {} with role: {} by: {}", request.getEmail(), request.getRole(), invitedBy);

        // Validate invite permissions based on inviter's role
        validateInvitePermission(request.getRole(), invitedByRole);

        // Check if there's already a pending invite for this email
        inviteTokenRepository.findByEmailAndStatus(request.getEmail(), InviteToken.InviteStatus.PENDING)
                .ifPresent(existing -> {
                    throw new BusinessException("A pending invite already exists for this email");
                });

        // Generate secure token
        String token = generateSecureToken();

        // Calculate expiration
        LocalDateTime expiresAt = LocalDateTime.now().plusSeconds(tokenExpirationMillis / 1000);

        // Create invite token entity
        InviteToken inviteToken = InviteToken.builder()
                .token(token)
                .email(request.getEmail())
                .role(request.getRole())
                .organizationId(request.getOrganizationId())
                .invitedBy(invitedBy)
                .invitedByRole(invitedByRole)
                .expiresAt(expiresAt)
                .usedAt(null)
                .status(InviteToken.InviteStatus.PENDING)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .message(request.getMessage())
                .build();

        inviteToken = inviteTokenRepository.save(inviteToken);

        // Send invitation email
        try {
            notificationServiceClient.sendInvitationEmail(
                    request.getEmail(),
                    token,
                    request.getRole().name(),
                    request.getFirstName(),
                    request.getLastName(),
                    request.getMessage()
            );
            log.info("Invitation email sent successfully to: {}", request.getEmail());
        } catch (Exception e) {
            log.error("Failed to send invitation email to: {}", request.getEmail(), e);
            // Don't fail the invite creation if email fails, but log it
        }

        return mapToResponse(inviteToken);
    }

    @Transactional
    public InviteResponse acceptInvite(AcceptInviteRequest request) {
        log.info("Accepting invite with token: {}", request.getToken());

        // Validate password confirmation
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BusinessException("Passwords do not match");
        }

        // Find the invite token
        InviteToken inviteToken = inviteTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BusinessException("Invalid invitation token"));

        // Validate invite status
        if (inviteToken.getStatus() != InviteToken.InviteStatus.PENDING) {
            throw new BusinessException("Invitation is not valid. Status: " + inviteToken.getStatus());
        }

        // Check if expired
        if (inviteToken.isExpired()) {
            inviteToken.setStatus(InviteToken.InviteStatus.EXPIRED);
            inviteTokenRepository.save(inviteToken);
            throw new BusinessException("Invitation has expired");
        }

        // Update invite status
        inviteToken.setStatus(InviteToken.InviteStatus.ACCEPTED);
        inviteToken.setUsedAt(LocalDateTime.now());
        inviteToken = inviteTokenRepository.save(inviteToken);

        // Create user account in Auth Service
        try {
            notificationServiceClient.createUserAccount(
                    request.getUsername(),
                    request.getPassword(),
                    inviteToken.getEmail(),
                    inviteToken.getRole().name(),
                    inviteToken.getOrganizationId(),
                    inviteToken.getFirstName(),
                    inviteToken.getLastName()
            );
            log.info("User account created successfully for: {}", request.getUsername());
        } catch (Exception e) {
            log.error("Failed to create user account for: {}", request.getUsername(), e);
            throw new BusinessException("Failed to create user account. Please contact support.");
        }

        return mapToResponse(inviteToken);
    }

    @Transactional(readOnly = true)
    public InviteResponse getInviteByToken(String token) {
        InviteToken inviteToken = inviteTokenRepository.findByToken(token)
                .orElseThrow(() -> new BusinessException("Invalid invitation token"));

        if (inviteToken.isExpired()) {
            inviteToken.setStatus(InviteToken.InviteStatus.EXPIRED);
            inviteTokenRepository.save(inviteToken);
            throw new BusinessException("Invitation has expired");
        }

        if (inviteToken.getStatus() != InviteToken.InviteStatus.PENDING) {
            throw new BusinessException("Invitation is not valid. Status: " + inviteToken.getStatus());
        }

        return mapToResponse(inviteToken);
    }

    @Transactional(readOnly = true)
    public List<InviteResponse> getInvitesByOrganization(String organizationId) {
        return inviteTokenRepository.findByOrganizationId(organizationId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InviteResponse> getInvitesByInviter(String invitedBy) {
        return inviteTokenRepository.findByInvitedBy(invitedBy).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void revokeInvite(Long inviteId) {
        InviteToken inviteToken = inviteTokenRepository.findById(inviteId)
                .orElseThrow(() -> new BusinessException("Invitation not found"));

        if (inviteToken.getStatus() != InviteToken.InviteStatus.PENDING) {
            throw new BusinessException("Cannot revoke invitation with status: " + inviteToken.getStatus());
        }

        inviteToken.setStatus(InviteToken.InviteStatus.REVOKED);
        inviteTokenRepository.save(inviteToken);
        log.info("Invitation revoked for email: {}", inviteToken.getEmail());
    }

    @Transactional
    public void cleanupExpiredInvites() {
        List<InviteToken> expiredInvites = inviteTokenRepository.findByStatusAndExpiresAtBefore(
                InviteToken.InviteStatus.PENDING,
                LocalDateTime.now()
        );

        expiredInvites.forEach(invite -> invite.setStatus(InviteToken.InviteStatus.EXPIRED));
        inviteTokenRepository.saveAll(expiredInvites);

        log.info("Cleaned up {} expired invitations", expiredInvites.size());
    }

    private void validateInvitePermission(InviteToken.InviteRole targetRole, String inviterRole) {
        switch (inviterRole.toUpperCase()) {
            case "SUPER_ADMIN":
                // Super Admin can invite anyone
                break;
            case "ADMIN":
                // Admin can invite Client Admin, Vendor Admin
                if (targetRole == InviteToken.InviteRole.SUPER_ADMIN) {
                    throw new BusinessException("Admin cannot invite Super Admin");
                }
                break;
            case "CLIENT_ADMIN":
                // Client Admin can only invite Client Users
                if (targetRole != InviteToken.InviteRole.CLIENT_USER) {
                    throw new BusinessException("Client Admin can only invite Client Users");
                }
                break;
            case "VENDOR_ADMIN":
                // Vendor Admin can only invite Recruiters
                if (targetRole != InviteToken.InviteRole.RECRUITER) {
                    throw new BusinessException("Vendor Admin can only invite Recruiters");
                }
                break;
            default:
                throw new BusinessException("User with role " + inviterRole + " does not have permission to invite users");
        }
    }

    private String generateSecureToken() {
        SecureRandom secureRandom = new SecureRandom();
        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
    }

    private InviteResponse mapToResponse(InviteToken inviteToken) {
        return InviteResponse.builder()
                .id(inviteToken.getId())
                .email(inviteToken.getEmail())
                .role(inviteToken.getRole())
                .organizationId(inviteToken.getOrganizationId())
                .invitedBy(inviteToken.getInvitedBy())
                .invitedByRole(inviteToken.getInvitedByRole())
                .expiresAt(inviteToken.getExpiresAt())
                .usedAt(inviteToken.getUsedAt())
                .status(inviteToken.getStatus())
                .firstName(inviteToken.getFirstName())
                .lastName(inviteToken.getLastName())
                .createdAt(inviteToken.getCreatedAt())
                .updatedAt(inviteToken.getUpdatedAt())
                .build();
    }
}
