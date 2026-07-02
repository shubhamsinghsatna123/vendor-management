package com.vms.auth.controller;

import com.vms.auth.dto.MessageResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class RoleTestController {

    @GetMapping("/all")
    public ResponseEntity<MessageResponse> publicAccess() {
        return ResponseEntity.ok(new MessageResponse("Public Secured Content (Anyone authenticated can see this)."));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> adminAccess() {
        return ResponseEntity.ok(new MessageResponse("Admin Board (Only users with ADMIN role can see this)."));
    }

    @GetMapping("/client")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<MessageResponse> clientAccess() {
        return ResponseEntity.ok(new MessageResponse("Client Board (Only users with CLIENT role can see this)."));
    }

    @GetMapping("/vendor")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<MessageResponse> vendorAccess() {
        return ResponseEntity.ok(new MessageResponse("Vendor Board (Only users with VENDOR role can see this)."));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<MessageResponse> recruiterAccess() {
        return ResponseEntity.ok(new MessageResponse("Recruiter Board (Only users with RECRUITER role can see this)."));
    }
}
