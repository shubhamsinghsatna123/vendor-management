package com.vms.vendor.controller;

import com.vms.vendor.dto.ApiResponse;
import com.vms.vendor.dto.VendorRequest;
import com.vms.vendor.dto.VendorResponse;
import com.vms.vendor.service.VendorService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vendors")
@RequiredArgsConstructor
public class VendorController {

    private final VendorService vendorService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    public ResponseEntity<ApiResponse<VendorResponse>> createVendor(
            @Valid @RequestBody VendorRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        
        VendorResponse created = vendorService.createVendor(request, principal.getUsername());
        ApiResponse<VendorResponse> response = ApiResponse.<VendorResponse>builder()
                .success(true)
                .message("Vendor created successfully")
                .data(created)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    public ResponseEntity<ApiResponse<Page<VendorResponse>>> getAllVendors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Page<VendorResponse> vendors = vendorService.getAllVendors(page, size, sortBy, direction);
        ApiResponse<Page<VendorResponse>> response = ApiResponse.<Page<VendorResponse>>builder()
                .success(true)
                .message("Vendors fetched successfully")
                .data(vendors)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getVendorById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest servletRequest) {

        if (!isAuthorizedForVendor(id, principal, servletRequest)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(false, "Access denied: You are not authorized to view this vendor profile", null));
        }

        VendorResponse vendor = vendorService.getVendorById(id);
        ApiResponse<VendorResponse> response = ApiResponse.<VendorResponse>builder()
                .success(true)
                .message("Vendor details fetched successfully")
                .data(vendor)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateVendor(
            @PathVariable Long id,
            @Valid @RequestBody VendorRequest request,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest servletRequest) {

        if (!isAuthorizedForVendor(id, principal, servletRequest)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(false, "Access denied: You are not authorized to update this vendor profile", null));
        }

        VendorResponse updated = vendorService.updateVendor(id, request);
        ApiResponse<VendorResponse> response = ApiResponse.<VendorResponse>builder()
                .success(true)
                .message("Vendor updated successfully")
                .data(updated)
                .build();
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable Long id) {
        vendorService.deleteVendor(id);
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("Vendor deleted successfully")
                .build();
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorResponse>> activateVendor(@PathVariable Long id) {
        VendorResponse activated = vendorService.activateVendor(id);
        ApiResponse<VendorResponse> response = ApiResponse.<VendorResponse>builder()
                .success(true)
                .message("Vendor activated successfully")
                .data(activated)
                .build();
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<VendorResponse>> deactivateVendor(@PathVariable Long id) {
        VendorResponse deactivated = vendorService.deactivateVendor(id);
        ApiResponse<VendorResponse> response = ApiResponse.<VendorResponse>builder()
                .success(true)
                .message("Vendor deactivated successfully")
                .data(deactivated)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    public ResponseEntity<ApiResponse<Page<VendorResponse>>> searchVendors(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Page<VendorResponse> vendors = vendorService.searchVendors(query, page, size, sortBy, direction);
        ApiResponse<Page<VendorResponse>> response = ApiResponse.<Page<VendorResponse>>builder()
                .success(true)
                .message("Search results fetched successfully")
                .data(vendors)
                .build();
        return ResponseEntity.ok(response);
    }

    private boolean isAuthorizedForVendor(Long id, UserDetails principal, HttpServletRequest request) {
        if (request.isUserInRole("ROLE_ADMIN") || request.isUserInRole("ROLE_RECRUITER")) {
            return true;
        }
        try {
            VendorResponse vendor = vendorService.getVendorById(id);
            return vendor.getVendorCode().equalsIgnoreCase(principal.getUsername()) ||
                   vendor.getEmail().equalsIgnoreCase(principal.getUsername());
        } catch (Exception e) {
            return false;
        }
    }

    @GetMapping("/count")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT', 'VENDOR')")
    public ResponseEntity<?> getVendorCount() {
        long count = vendorService.getVendorCount();
        return ResponseEntity.ok(java.util.Map.of("count", count));
    }
}
