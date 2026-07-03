package com.vms.onboarding.dto;

import com.vms.onboarding.entity.InviteToken;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InviteResponse {

    private Long id;
    private String email;
    private InviteToken.InviteRole role;
    private String organizationId;
    private String invitedBy;
    private String invitedByRole;
    private LocalDateTime expiresAt;
    private LocalDateTime usedAt;
    private InviteToken.InviteStatus status;
    private String firstName;
    private String lastName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
