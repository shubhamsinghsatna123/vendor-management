package com.vms.onboarding.repository;

import com.vms.onboarding.entity.InviteToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface InviteTokenRepository extends JpaRepository<InviteToken, Long> {

    Optional<InviteToken> findByToken(String token);

    Optional<InviteToken> findByEmailAndStatus(String email, InviteToken.InviteStatus status);

    List<InviteToken> findByOrganizationId(String organizationId);

    List<InviteToken> findByInvitedBy(String invitedBy);

    List<InviteToken> findByStatusAndExpiresAtBefore(InviteToken.InviteStatus status, LocalDateTime dateTime);

    void deleteByExpiresAtBefore(LocalDateTime dateTime);
}
