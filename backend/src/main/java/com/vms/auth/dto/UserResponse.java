package com.vms.auth.dto;

import java.time.LocalDateTime;

public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String role;
    private String organizationId;
    private boolean isEnabled;
    private LocalDateTime createdAt;

    // Profile fields
    private String companyName;
    private String companyDomain;
    private String country;
    private String timeZone;
    private String currency;

    private String employeeId;
    private String firstName;
    private String lastName;
    private String mobileNumber;
    private String department;
    private String designation;
    private String manager;

    public UserResponse() {}

    public UserResponse(Long id, String username, String email, String role, boolean isEnabled, LocalDateTime createdAt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.isEnabled = isEnabled;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }
    public boolean isEnabled() { return isEnabled; }
    public void setEnabled(boolean isEnabled) { this.isEnabled = isEnabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getCompanyDomain() { return companyDomain; }
    public void setCompanyDomain(String companyDomain) { this.companyDomain = companyDomain; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getTimeZone() { return timeZone; }
    public void setTimeZone(String timeZone) { this.timeZone = timeZone; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getManager() { return manager; }
    public void setManager(String manager) { this.manager = manager; }

    public static UserResponseBuilder builder() {
        return new UserResponseBuilder();
    }

    public static class UserResponseBuilder {
        private UserResponse res = new UserResponse();

        public UserResponseBuilder id(Long id) { res.id = id; return this; }
        public UserResponseBuilder username(String username) { res.username = username; return this; }
        public UserResponseBuilder email(String email) { res.email = email; return this; }
        public UserResponseBuilder role(String role) { res.role = role; return this; }
        public UserResponseBuilder organizationId(String organizationId) { res.organizationId = organizationId; return this; }
        public UserResponseBuilder isEnabled(boolean isEnabled) { res.isEnabled = isEnabled; return this; }
        public UserResponseBuilder createdAt(LocalDateTime createdAt) { res.createdAt = createdAt; return this; }
        public UserResponseBuilder companyName(String companyName) { res.companyName = companyName; return this; }
        public UserResponseBuilder companyDomain(String companyDomain) { res.companyDomain = companyDomain; return this; }
        public UserResponseBuilder country(String country) { res.country = country; return this; }
        public UserResponseBuilder timeZone(String timeZone) { res.timeZone = timeZone; return this; }
        public UserResponseBuilder currency(String currency) { res.currency = currency; return this; }
        public UserResponseBuilder employeeId(String employeeId) { res.employeeId = employeeId; return this; }
        public UserResponseBuilder firstName(String firstName) { res.firstName = firstName; return this; }
        public UserResponseBuilder lastName(String lastName) { res.lastName = lastName; return this; }
        public UserResponseBuilder mobileNumber(String mobileNumber) { res.mobileNumber = mobileNumber; return this; }
        public UserResponseBuilder department(String department) { res.department = department; return this; }
        public UserResponseBuilder designation(String designation) { res.designation = designation; return this; }
        public UserResponseBuilder manager(String manager) { res.manager = manager; return this; }

        public UserResponse build() {
            return res;
        }
    }
}
