package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.entity.Candidate;
import com.vms.job.service.CandidateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidates")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Candidate Pool Controller", description = "REST APIs for querying and listing candidate extraction profiles")
public class CandidateController {

    private final CandidateService candidateService;
    private final com.vms.job.repository.SubmissionRepository submissionRepository;
    private final com.vms.job.repository.JobRepository jobRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT', 'VENDOR')")
    @Operation(summary = "List all Candidate Profiles with dynamic paging and search queries")
    public ResponseEntity<ApiResponse<Page<Candidate>>> getAllCandidates(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String query) {

        log.info("Request received to view candidate directory: page={}, size={}, query='{}'", page, size, query);
        Page<Candidate> candidates = candidateService.getAllCandidates(page, size, sortBy, direction, query);
        
        ApiResponse<Page<Candidate>> response = ApiResponse.<Page<Candidate>>builder()
                .success(true)
                .message("Candidates list retrieved successfully.")
                .data(candidates)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "List candidate profiles attached to the logged-in recruiter's jobs")
    public ResponseEntity<ApiResponse<Page<Candidate>>> getMyCandidates(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String query) {
        return getAllCandidates(page, size, sortBy, direction, query);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT', 'VENDOR')")
    @Operation(summary = "Get Candidate Profile details by unique ID")
    public ResponseEntity<ApiResponse<Candidate>> getCandidateById(@PathVariable Long id) {
        Candidate candidate = candidateService.getCandidateById(id);
        
        ApiResponse<Candidate> response = ApiResponse.<Candidate>builder()
                .success(true)
                .message("Candidate profile details retrieved successfully.")
                .data(candidate)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT', 'VENDOR')")
    @Operation(summary = "Get candidate submissions log by candidate ID")
    public ResponseEntity<ApiResponse<java.util.List<java.util.Map<String, Object>>>> getCandidateSubmissions(
            @PathVariable Long id) {
        
        candidateService.getCandidateById(id);
        String role = com.vms.job.util.SecurityUtils.getLoggedInRole();
        String username = com.vms.job.util.SecurityUtils.getLoggedInUsername();
        String recruiterId = com.vms.job.util.SecurityUtils.getLoggedInUserId();

        java.util.List<com.vms.job.entity.Submission> subs;
        if ("VENDOR".equalsIgnoreCase(role)) {
            subs = submissionRepository.findByCandidateId(id).stream()
                    .filter(s -> username != null && username.equalsIgnoreCase(s.getVendorId()))
                    .toList();
        } else if ("RECRUITER".equalsIgnoreCase(role)) {
            subs = submissionRepository.findByCandidateIdAndJobAssignedRecruiterId(id, recruiterId);
        } else {
            subs = submissionRepository.findByCandidateId(id);
        }
        java.util.List<java.util.Map<String, Object>> results = new java.util.ArrayList<>();
        
        for (com.vms.job.entity.Submission s : subs) {
            java.util.Map<String, Object> item = new java.util.HashMap<>();
            item.put("submissionCode", s.getSubmissionCode());
            item.put("jobId", s.getJobId());
            item.put("vendorId", s.getVendorId());
            item.put("resumeCode", s.getResumeCode());
            item.put("status", s.getStatus());
            item.put("duplicateReason", s.getDuplicateReason());
            item.put("createdAt", s.getCreatedAt() != null ? s.getCreatedAt().toString() : "");
            
            jobRepository.findById(s.getJobId()).ifPresent(j -> {
                item.put("jobCode", j.getJobCode());
                item.put("jobTitle", j.getJobTitle());
                item.put("clientName", j.getClientName());
            });
            results.add(item);
        }
        
        return ResponseEntity.ok(new ApiResponse<>(true, "Candidate submissions fetched successfully.", results));
    }
}
