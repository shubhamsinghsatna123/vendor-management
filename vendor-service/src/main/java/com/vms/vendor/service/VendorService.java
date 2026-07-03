package com.vms.vendor.service;

import com.vms.vendor.dto.VendorRequest;
import com.vms.vendor.dto.VendorResponse;
import org.springframework.data.domain.Page;

public interface VendorService {
    VendorResponse createVendor(VendorRequest request, String createdBy);
    VendorResponse updateVendor(Long id, VendorRequest request);
    VendorResponse getVendorById(Long id);
    VendorResponse getVendorByCode(String code);
    VendorResponse getVendorByEmail(String email);
    void deleteVendor(Long id);
    VendorResponse activateVendor(Long id);
    VendorResponse deactivateVendor(Long id);
    Page<VendorResponse> getAllVendors(int page, int size, String sortBy, String direction);
    Page<VendorResponse> searchVendors(String query, int page, int size, String sortBy, String direction);
    long getVendorCount();
}
