package com.vms.auth.service;

import com.vms.auth.dto.*;
import com.vms.auth.entity.RefreshToken;
import com.vms.auth.entity.User;
import com.vms.auth.jwt.JwtTokenProvider;
import com.vms.auth.entity.Role;
import com.vms.auth.repository.RoleRepository;
import com.vms.auth.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final EmailService emailService;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       RefreshTokenService refreshTokenService,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.refreshTokenService = refreshTokenService;
        this.emailService = emailService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request, boolean force) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        // 1. Enforce only one Super Admin setup limit (unless force mode)
        if ("SUPER_ADMIN".equalsIgnoreCase(request.getRole()) && !force && !userRepository.findByRole_Name("SUPER_ADMIN").isEmpty()) {
            throw new IllegalArgumentException("Only one Super Admin can be created during system setup. Use ?force=true to override.");
        }

        // 2. Restrict public registration for Recruiter or Vendor roles
        if ("RECRUITER".equalsIgnoreCase(request.getRole()) || "VENDOR".equalsIgnoreCase(request.getRole())) {
            throw new IllegalArgumentException("Public registration is restricted for Recruiters and Vendors. Please have an Administrator provision your account.");
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + request.getRole()));

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .isEnabled(true)
                .companyName(request.getCompanyName())
                .companyDomain(request.getCompanyDomain())
                .country(request.getCountry())
                .timeZone(request.getTimeZone())
                .currency(request.getCurrency())
                .employeeId(request.getEmployeeId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .mobileNumber(request.getMobileNumber())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .manager(request.getManager())
                .build();

        User savedUser = userRepository.save(user);

        return UserResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .role(savedUser.getRole().getName())
                .isEnabled(savedUser.isEnabled())
                .createdAt(savedUser.getCreatedAt())
                .companyName(savedUser.getCompanyName())
                .companyDomain(savedUser.getCompanyDomain())
                .country(savedUser.getCountry())
                .timeZone(savedUser.getTimeZone())
                .currency(savedUser.getCurrency())
                .employeeId(savedUser.getEmployeeId())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .mobileNumber(savedUser.getMobileNumber())
                .department(savedUser.getDepartment())
                .designation(savedUser.getDesignation())
                .manager(savedUser.getManager())
                .build();
    }

    @Transactional
    public UserResponse createUser(RegisterRequest request, String creatorUsername) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        // Super Admin validation
        if ("SUPER_ADMIN".equalsIgnoreCase(request.getRole()) && !userRepository.findByRole_Name("SUPER_ADMIN").isEmpty()) {
            throw new IllegalArgumentException("Only one Super Admin can be created during system setup");
        }

        User creator = userRepository.findByUsername(creatorUsername)
                .orElseThrow(() -> new IllegalArgumentException("Creator user not found"));

        String creatorRole = creator.getRole() != null ? creator.getRole().getName() : "";
        String assignedOrgId;

        if ("VENDOR_ADMIN".equalsIgnoreCase(creatorRole) || "CLIENT_ADMIN".equalsIgnoreCase(creatorRole)) {
            assignedOrgId = creator.getOrganizationId();
        } else {
            assignedOrgId = request.getOrganizationId();
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + request.getRole()));

        String rawPassword = request.getPassword();
        if (rawPassword == null || rawPassword.isBlank()) {
            rawPassword = generateSecurePassword();
        }

        boolean enabled = request.getIsEnabled() == null ? true : request.getIsEnabled();
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .organizationId(assignedOrgId)
                .isEnabled(enabled)
                .companyName(request.getCompanyName())
                .companyDomain(request.getCompanyDomain())
                .country(request.getCountry())
                .timeZone(request.getTimeZone())
                .currency(request.getCurrency())
                .employeeId(request.getEmployeeId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .mobileNumber(request.getMobileNumber())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .manager(request.getManager())
                .build();

        User savedUser = userRepository.save(user);

        // Send login credentials via email / console
        emailService.sendCredentialsEmail(savedUser.getEmail(), savedUser.getUsername(), rawPassword, role.getName());

        return UserResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .role(savedUser.getRole().getName())
                .organizationId(savedUser.getOrganizationId())
                .isEnabled(savedUser.isEnabled())
                .createdAt(savedUser.getCreatedAt())
                .companyName(savedUser.getCompanyName())
                .companyDomain(savedUser.getCompanyDomain())
                .country(savedUser.getCountry())
                .timeZone(savedUser.getTimeZone())
                .currency(savedUser.getCurrency())
                .employeeId(savedUser.getEmployeeId())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .mobileNumber(savedUser.getMobileNumber())
                .department(savedUser.getDepartment())
                .designation(savedUser.getDesignation())
                .manager(savedUser.getManager())
                .build();
    }

    @Transactional
    public UserResponse createUserFromInvite(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + request.getRole()));

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .organizationId(request.getOrganizationId())
                .isEnabled(true)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .build();

        User savedUser = userRepository.save(user);

        return UserResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .role(savedUser.getRole().getName())
                .organizationId(savedUser.getOrganizationId())
                .isEnabled(savedUser.isEnabled())
                .createdAt(savedUser.getCreatedAt())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .build();
    }

    private String generateSecurePassword() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        java.security.SecureRandom random = new java.security.SecureRandom();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsernameOrEmail(request.getUsernameOrEmail(), request.getUsernameOrEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid username/email or password"));

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String accessToken = tokenProvider.generateAccessToken(user);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getId());

        return AuthResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .build();
    }

    public TokenRefreshResponse refreshToken(TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    String accessToken = tokenProvider.generateAccessToken(user);
                    RefreshToken newRefreshToken = refreshTokenService.createRefreshToken(user.getId());
                    return TokenRefreshResponse.builder()
                            .accessToken(accessToken)
                            .refreshToken(newRefreshToken.getToken())
                            .build();
                })
                .orElseThrow(() -> new IllegalArgumentException("Refresh token is not valid or does not exist"));
    }

    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Incorrect current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public UserResponse getUserProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .isEnabled(user.isEnabled())
                .createdAt(user.getCreatedAt())
                .companyName(user.getCompanyName())
                .companyDomain(user.getCompanyDomain())
                .country(user.getCountry())
                .timeZone(user.getTimeZone())
                .currency(user.getCurrency())
                .employeeId(user.getEmployeeId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .mobileNumber(user.getMobileNumber())
                .department(user.getDepartment())
                .designation(user.getDesignation())
                .manager(user.getManager())
                .build();
    }

    public boolean superAdminExists() {
        return !userRepository.findByRole_Name("SUPER_ADMIN").isEmpty();
    }

    public java.util.List<UserResponse> getUsersByRole(String roleName) {
        return userRepository.findByRole_Name(roleName.toUpperCase()).stream()
                .map(user -> UserResponse.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .email(user.getEmail())
                        .role(user.getRole().getName())
                        .isEnabled(user.isEnabled())
                        .createdAt(user.getCreatedAt())
                        .companyName(user.getCompanyName())
                        .companyDomain(user.getCompanyDomain())
                        .country(user.getCountry())
                        .timeZone(user.getTimeZone())
                        .currency(user.getCurrency())
                        .employeeId(user.getEmployeeId())
                        .firstName(user.getFirstName())
                        .lastName(user.getLastName())
                        .mobileNumber(user.getMobileNumber())
                        .department(user.getDepartment())
                        .designation(user.getDesignation())
                        .manager(user.getManager())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    public long getUserCountByRole(String roleName) {
        return userRepository.countByRole_Name(roleName.toUpperCase());
    }

    public long getTotalUserCount() {
        return userRepository.count();
    }
}
