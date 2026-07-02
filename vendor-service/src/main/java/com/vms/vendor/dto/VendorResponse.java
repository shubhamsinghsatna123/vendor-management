package com.vms.vendor.dto;

import com.vms.vendor.entity.VendorStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendorResponse {
    private Long id;
    private String vendorCode;
    private String vendorName;
    private String companyName;
    private String contactPerson;
    private String email;
    private String phone;
    private String alternatePhone;
    private String gstNumber;
    private String panNumber;
    private String address;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String website;
    private VendorStatus status;
    private boolean isActive;
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;
    private String createdBy;
}
