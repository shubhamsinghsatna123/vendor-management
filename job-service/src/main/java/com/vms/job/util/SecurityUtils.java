package com.vms.job.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Map;

public class SecurityUtils {

    public static String getLoggedInUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserDetails) {
            return ((UserDetails) authentication.getPrincipal()).getUsername();
        }
        return null;
    }

    public static String getLoggedInRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            return authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .map(role -> role.replace("ROLE_", ""))
                    .findFirst()
                    .orElse(null);
        }
        return null;
    }

    public static String getLoggedInUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return null;
        }
        Object details = authentication.getDetails();
        if (details instanceof Map<?, ?> detailMap) {
            Object userId = detailMap.get("userId");
            if (userId != null && !String.valueOf(userId).isBlank()) {
                return String.valueOf(userId);
            }
        }
        return getLoggedInUsername();
    }

    public static boolean hasRole(String role) {
        String loggedInRole = getLoggedInRole();
        return loggedInRole != null && loggedInRole.equalsIgnoreCase(role);
    }
}
