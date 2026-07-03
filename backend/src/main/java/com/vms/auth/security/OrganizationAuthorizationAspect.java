package com.vms.auth.security;

import com.vms.auth.entity.User;
import com.vms.auth.repository.UserRepository;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class OrganizationAuthorizationAspect {

    private static final Logger log = LoggerFactory.getLogger(OrganizationAuthorizationAspect.class);

    private final UserRepository userRepository;

    public OrganizationAuthorizationAspect(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Around("@annotation(organizationAccess)")
    public Object checkOrganizationAccess(ProceedingJoinPoint joinPoint, OrganizationAccess organizationAccess) throws Throwable {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("User not authenticated");
        }

        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AccessDeniedException("User not found"));

        // Super Admin can access any organization
        if (user.getRole() != null && "SUPER_ADMIN".equals(user.getRole().getName())) {
            log.debug("Super Admin accessing resource across organizations");
            return joinPoint.proceed();
        }

        // Check if user has organization_id
        String userOrgId = user.getOrganizationId();
        if (userOrgId == null || userOrgId.isBlank()) {
            throw new AccessDeniedException("User does not belong to any organization");
        }

        // Get the target organization ID from the method parameters
        String targetOrgId = extractOrganizationId(joinPoint.getArgs(), organizationAccess.value());

        if (targetOrgId == null || targetOrgId.isBlank()) {
            log.warn("Target organization ID not found in method parameters");
            return joinPoint.proceed(); // Allow if no specific organization is being accessed
        }

        // Check organization access
        if (!userOrgId.equals(targetOrgId)) {
            log.warn("User {} from organization {} attempted to access organization {}", 
                    username, userOrgId, targetOrgId);
            throw new AccessDeniedException("Access denied: User does not have access to this organization");
        }

        log.debug("User {} accessing organization {}", username, targetOrgId);
        return joinPoint.proceed();
    }

    private String extractOrganizationId(Object[] args, String paramName) {
        if (paramName.isEmpty()) {
            // Try to find organizationId in any string parameter
            for (Object arg : args) {
                if (arg instanceof String && ((String) arg).length() > 0) {
                    return (String) arg;
                }
            }
            return null;
        }

        // Extract from specific parameter name (would require parameter name retention or @RequestParam mapping)
        // For now, return the first string argument if paramName is specified
        for (Object arg : args) {
            if (arg instanceof String) {
                return (String) arg;
            }
        }
        return null;
    }
}
