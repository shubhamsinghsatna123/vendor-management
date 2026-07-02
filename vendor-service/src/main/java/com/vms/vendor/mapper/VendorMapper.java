package com.vms.vendor.mapper;

import com.vms.vendor.dto.VendorRequest;
import com.vms.vendor.dto.VendorResponse;
import com.vms.vendor.entity.Vendor;
import org.springframework.stereotype.Component;

@Component
public class VendorMapper {

    public Vendor toEntity(VendorRequest request) {
        if (request == null) {
            return null;
        }

        return Vendor.builder()
                .vendorName(request.getVendorName())
                .companyName(request.getCompanyName())
                .contactPerson(request.getContactPerson())
                .email(request.getEmail())
                .phone(request.getPhone())
                .alternatePhone(request.getAlternatePhone())
                .gstNumber(request.getGstNumber())
                .panNumber(request.getPanNumber())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .country(request.getCountry())
                .postalCode(request.getPostalCode())
                .website(request.getWebsite())
                .build();
    }

    public VendorResponse toResponse(Vendor vendor) {
        if (vendor == null) {
            return null;
        }

        return VendorResponse.builder()
                .id(vendor.getId())
                .vendorCode(vendor.getVendorCode())
                .vendorName(vendor.getVendorName())
                .companyName(vendor.getCompanyName())
                .contactPerson(vendor.getContactPerson())
                .email(vendor.getEmail())
                .phone(vendor.getPhone())
                .alternatePhone(vendor.getAlternatePhone())
                .gstNumber(vendor.getGstNumber())
                .panNumber(vendor.getPanNumber())
                .address(vendor.getAddress())
                .city(vendor.getCity())
                .state(vendor.getState())
                .country(vendor.getCountry())
                .postalCode(vendor.getPostalCode())
                .website(vendor.getWebsite())
                .status(vendor.getStatus())
                .isActive(vendor.isActive())
                .createdDate(vendor.getCreatedDate())
                .updatedDate(vendor.getUpdatedDate())
                .createdBy(vendor.getCreatedBy())
                .build();
    }

    public void updateEntity(Vendor vendor, VendorRequest request) {
        if (request == null || vendor == null) {
            return;
        }

        vendor.setVendorName(request.getVendorName());
        vendor.setCompanyName(request.getCompanyName());
        vendor.setContactPerson(request.getContactPerson());
        vendor.setEmail(request.getEmail());
        vendor.setPhone(request.getPhone());
        vendor.setAlternatePhone(request.getAlternatePhone());
        vendor.setGstNumber(request.getGstNumber());
        vendor.setPanNumber(request.getPanNumber());
        vendor.setAddress(request.getAddress());
        vendor.setCity(request.getCity());
        vendor.setState(request.getState());
        vendor.setCountry(request.getCountry());
        vendor.setPostalCode(request.getPostalCode());
        vendor.setWebsite(request.getWebsite());
    }
}
