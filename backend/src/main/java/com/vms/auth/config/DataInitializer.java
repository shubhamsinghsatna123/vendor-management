package com.vms.auth.config;

import com.vms.auth.entity.Permission;
import com.vms.auth.entity.Role;
import com.vms.auth.repository.PermissionRepository;
import com.vms.auth.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public DataInitializer(RoleRepository roleRepository, PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. Seed Permissions
        seedPermission("OP_CREATE_JOB", "Ability to create new Job Requisitions");
        seedPermission("OP_EDIT_JOB", "Ability to modify Job Requisition configurations");
        seedPermission("OP_DELETE_JOB", "Ability to delete Job listings");
        seedPermission("OP_UPLOAD_RESUME", "Ability to upload resumes");
        seedPermission("OP_VIEW_VENDORS", "Ability to list vendor directories");
        seedPermission("OP_MANAGE_SUBMISSIONS", "Ability to advance hiring stages");

        // 2. Fetch seeded permissions to map them
        Permission opCreateJob = permissionRepository.findByName("OP_CREATE_JOB").orElse(null);
        Permission opEditJob = permissionRepository.findByName("OP_EDIT_JOB").orElse(null);
        Permission opDeleteJob = permissionRepository.findByName("OP_DELETE_JOB").orElse(null);
        Permission opUploadResume = permissionRepository.findByName("OP_UPLOAD_RESUME").orElse(null);
        Permission opViewVendors = permissionRepository.findByName("OP_VIEW_VENDORS").orElse(null);
        Permission opManageSubmissions = permissionRepository.findByName("OP_MANAGE_SUBMISSIONS").orElse(null);

        Set<Permission> allPermissions = new HashSet<>();
        if (opCreateJob != null) allPermissions.add(opCreateJob);
        if (opEditJob != null) allPermissions.add(opEditJob);
        if (opDeleteJob != null) allPermissions.add(opDeleteJob);
        if (opUploadResume != null) allPermissions.add(opUploadResume);
        if (opViewVendors != null) allPermissions.add(opViewVendors);
        if (opManageSubmissions != null) allPermissions.add(opManageSubmissions);

        Set<Permission> vendorPermissions = new HashSet<>();
        if (opUploadResume != null) vendorPermissions.add(opUploadResume);
        if (opManageSubmissions != null) vendorPermissions.add(opManageSubmissions);

        // 3. Seed Roles (Hierarchical Model)
        seedRole("SUPER_ADMIN", "Overall System Super Administrator", allPermissions);
        seedRole("ADMIN", "Enterprise Platform Administrator", allPermissions);
        seedRole("CLIENT_ADMIN", "Client Organization Administrator", allPermissions);
        seedRole("CLIENT_USER", "Client Hiring Manager", new HashSet<>());
        seedRole("VENDOR_ADMIN", "Vendor Organization Administrator", vendorPermissions);
        seedRole("RECRUITER", "Staffing Specialist / Recruiter", vendorPermissions);
    }

    private void seedPermission(String name, String description) {
        if (!permissionRepository.findByName(name).isPresent()) {
            Permission p = new Permission();
            p.setName(name);
            p.setDescription(description);
            permissionRepository.save(p);
        }
    }

    private void seedRole(String name, String description, Set<Permission> permissions) {
        Role role = roleRepository.findByName(name).orElse(null);
        if (role == null) {
            role = new Role();
            role.setName(name);
            role.setDescription(description);
            role.setPermissions(permissions);
            roleRepository.save(role);
        } else {
            // Ensure permissions are updated if needed
            role.setPermissions(permissions);
            roleRepository.save(role);
        }
    }
}
