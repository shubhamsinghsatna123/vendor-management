package com.vms.vendor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendorRequest {

    @NotBlank(message = "Vendor name is required")
    @Size(max = 100, message = "Vendor name must be less than 100 characters")
    private String vendorName;

    @NotBlank(message = "Company name is required")
    @Size(max = 100, message = "Company name must be less than 100 characters")
    private String companyName;

    @Size(max = 100, message = "Contact person name must be less than 100 characters")
    private String contactPerson;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    @Size(max = 100, message = "Email must be less than 100 characters")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^\\+?[0-9\\-\\s]{7,15}$", message = "Please provide a valid phone number")
    private String phone;

    @Pattern(regexp = "^$|^\\+?[0-9\\-\\s]{7,15}$", message = "Please provide a valid alternate phone number")
    private String alternatePhone;

    @Pattern(regexp = "^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$", message = "Please provide a valid GST number")
    private String gstNumber;

    @Pattern(regexp = "^$|^[A-Z]{5}[0-9]{4}[A-Z]{1}$", message = "Please provide a valid PAN card number")
    private String panNumber;

    @Size(max = 255, message = "Address must be less than 255 characters")
    private String address;

    @Size(max = 100, message = "City name must be less than 100 characters")
    private String city;

    @Size(max = 100, message = "State name must be less than 100 characters")
    private String state;

    @Size(max = 100, message = "Country name must be less than 100 characters")
    private String country;

    @Size(max = 20, message = "Postal code must be less than 20 characters")
    private String postalCode;

    @Size(max = 100, message = "Website must be less than 100 characters")
    private String website;
}
