package com.vms.auth.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private String password;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(name = "organization_id", length = 100)
    private String organizationId;

    @Column(name = "is_enabled")
    private boolean isEnabled = true;

    // Initial Setup fields
    @Column(name = "company_name", length = 150)
    private String companyName;

    @Column(name = "company_domain", length = 150)
    private String companyDomain;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "time_zone", length = 100)
    private String timeZone;

    @Column(name = "currency", length = 50)
    private String currency;

    // Recruiter specific fields
    @Column(name = "employee_id", length = 50)
    private String employeeId;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", length = 100)
    private String lastName;

    @Column(name = "mobile_number", length = 50)
    private String mobileNumber;

    @Column(name = "department", length = 100)
    private String department;

    @Column(name = "designation", length = 100)
    private String designation;

    @Column(name = "manager", length = 100)
    private String manager;

    public User() {}

    public User(Long id, String username, String email, String password, Role role, boolean isEnabled) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.role = role;
        this.isEnabled = isEnabled;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }
    public boolean isEnabled() { return isEnabled; }
    public void setEnabled(boolean isEnabled) { this.isEnabled = isEnabled; }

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

    public static UserBuilder builder() {
        return new UserBuilder();
    }

    public static class UserBuilder {
        private User user = new User();

        public UserBuilder id(Long id) { user.setId(id); return this; }
        public UserBuilder username(String username) { user.setUsername(username); return this; }
        public UserBuilder email(String email) { user.setEmail(email); return this; }
        public UserBuilder password(String password) { user.setPassword(password); return this; }
        public UserBuilder role(Role role) { user.setRole(role); return this; }
        public UserBuilder organizationId(String organizationId) { user.setOrganizationId(organizationId); return this; }
        public UserBuilder isEnabled(boolean isEnabled) { user.setEnabled(isEnabled); return this; }
        public UserBuilder companyName(String companyName) { user.setCompanyName(companyName); return this; }
        public UserBuilder companyDomain(String companyDomain) { user.setCompanyDomain(companyDomain); return this; }
        public UserBuilder country(String country) { user.setCountry(country); return this; }
        public UserBuilder timeZone(String timeZone) { user.setTimeZone(timeZone); return this; }
        public UserBuilder currency(String currency) { user.setCurrency(currency); return this; }
        public UserBuilder employeeId(String employeeId) { user.setEmployeeId(employeeId); return this; }
        public UserBuilder firstName(String firstName) { user.setFirstName(firstName); return this; }
        public UserBuilder lastName(String lastName) { user.setLastName(lastName); return this; }
        public UserBuilder mobileNumber(String mobileNumber) { user.setMobileNumber(mobileNumber); return this; }
        public UserBuilder department(String department) { user.setDepartment(department); return this; }
        public UserBuilder designation(String designation) { user.setDesignation(designation); return this; }
        public UserBuilder manager(String manager) { user.setManager(manager); return this; }

        public User build() {
            return user;
        }
    }
}
