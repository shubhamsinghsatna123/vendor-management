package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.dto.DashboardStatsDto;
import com.vms.job.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Dashboard Statistics Controller", description = "REST APIs for retrieving candidate uploads, alerts, and workflow KPIs")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT', 'VENDOR')")
    @Operation(summary = "Get unified stats count and visualization chart data for the layout panels")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        log.info("Request received to fetch dashboard statistics metrics.");
        DashboardStatsDto stats = dashboardService.getDashboardStats();
        
        ApiResponse<DashboardStatsDto> response = ApiResponse.<DashboardStatsDto>builder()
                .success(true)
                .message("Dashboard statistics loaded successfully.")
                .data(stats)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Get dashboard statistics scoped to the logged-in recruiter")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getMyDashboardStats() {
        return getDashboardStats();
    }
}
