package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.entity.Candidate;
import com.vms.job.entity.Job;
import com.vms.job.entity.Submission;
import com.vms.job.repository.CandidateRepository;
import com.vms.job.repository.JobRepository;
import com.vms.job.repository.SubmissionRepository;
import com.vms.job.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Reports Controller", description = "REST APIs for generating candidate metrics, vendor performance logs, and duplicate matches reports")
public class ReportController {

    private final JobRepository jobRepository;
    private final CandidateRepository candidateRepository;
    private final SubmissionRepository submissionRepository;

    @GetMapping("/vendors")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Get report list of Vendor partner performance")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorReport() {
        log.info("Generating Vendor partner performance metrics report...");
        List<Submission> submissions = getScopedSubmissions();
        Map<String, Map<String, Object>> vendorStats = new HashMap<>();

        for (Submission sub : submissions) {
            String vId = sub.getVendorId();
            if (vId == null) continue;

            vendorStats.putIfAbsent(vId, new HashMap<>());
            Map<String, Object> stats = vendorStats.get(vId);
            stats.put("vendorId", vId);
            stats.put("totalSubmissions", (long) stats.getOrDefault("totalSubmissions", 0L) + 1L);
            
            if ("SUBMITTED".equals(sub.getStatus())) {
                stats.put("validSubmissions", (long) stats.getOrDefault("validSubmissions", 0L) + 1L);
            } else if ("DUPLICATE".equals(sub.getStatus())) {
                stats.put("duplicateSubmissions", (long) stats.getOrDefault("duplicateSubmissions", 0L) + 1L);
            }
        }

        // Fill in defaults
        for (Map<String, Object> stats : vendorStats.values()) {
            stats.putIfAbsent("totalSubmissions", 0L);
            stats.putIfAbsent("validSubmissions", 0L);
            stats.putIfAbsent("duplicateSubmissions", 0L);
            long total = (long) stats.get("totalSubmissions");
            long valid = (long) stats.get("validSubmissions");
            double ratio = total > 0 ? ((double) valid / total) * 100 : 0.0;
            stats.put("qualityScore", Math.round(ratio));
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendor reports fetched successfully.", new ArrayList<>(vendorStats.values())));
    }

    @GetMapping("/jobs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT')")
    @Operation(summary = "Get report analysis of Job requisitions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getJobReport() {
        log.info("Generating Job Requisitions analysis metrics...");
        List<Job> jobs = getScopedJobs();
        List<Map<String, Object>> results = new ArrayList<>();

        for (Job job : jobs) {
            Map<String, Object> item = new HashMap<>();
            item.put("jobCode", job.getJobCode());
            item.put("jobTitle", job.getJobTitle());
            item.put("clientName", job.getClientName());
            item.put("priority", job.getPriority());
            item.put("status", job.getStatus());
            
            long submissionsCount = submissionRepository.findByJobId(job.getId()).size();
            item.put("submissionCount", submissionsCount);
            item.put("createdAt", job.getCreatedAt() != null ? job.getCreatedAt().toString() : "");
            results.add(item);
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Job reports fetched successfully.", results));
    }

    @GetMapping("/candidates")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Get report details of Candidate source pipelines")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCandidateReport() {
        log.info("Generating Candidate pool analysis metrics report...");
        List<Candidate> candidates = getScopedCandidates();
        List<Map<String, Object>> results = new ArrayList<>();

        for (Candidate c : candidates) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", c.getId());
            item.put("name", c.getName());
            item.put("email", c.getEmail());
            item.put("phone", c.getPhone());
            item.put("skills", c.getPrimarySkills());
            item.put("education", c.getEducation());
            item.put("experience", c.getExperience());
            item.put("currentCompany", c.getCurrentCompany());
            results.add(item);
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Candidate reports fetched successfully.", results));
    }

    @GetMapping("/duplicates")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Get report logs of Candidate Duplicate warnings matches")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDuplicateReport() {
        log.info("Generating Duplicate matches metrics report...");
        List<Submission> submissions = getScopedSubmissions();
        List<Map<String, Object>> results = new ArrayList<>();

        for (Submission sub : submissions) {
            if (!"DUPLICATE".equals(sub.getStatus())) continue;

            Map<String, Object> item = new HashMap<>();
            item.put("submissionCode", sub.getSubmissionCode());
            item.put("vendorId", sub.getVendorId());
            item.put("duplicateReason", sub.getDuplicateReason());
            item.put("createdAt", sub.getCreatedAt() != null ? sub.getCreatedAt().toString() : "");

            candidateRepository.findById(sub.getCandidateId()).ifPresent(c -> {
                item.put("candidateName", c.getName());
                item.put("candidateEmail", c.getEmail());
            });

            jobRepository.findById(sub.getJobId()).ifPresent(j -> {
                item.put("jobTitle", j.getJobTitle());
                item.put("jobCode", j.getJobCode());
            });

            results.add(item);
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Duplicate warning reports fetched successfully.", results));
    }

    @GetMapping("/submissions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'VENDOR')")
    @Operation(summary = "Get report analysis of submissions status pipeline")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSubmissionReport() {
        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();

        List<Submission> submissions;
        if ("VENDOR".equalsIgnoreCase(role)) {
            submissions = submissionRepository.findByVendorId(username);
        } else if ("RECRUITER".equalsIgnoreCase(role)) {
            submissions = submissionRepository.findByJobAssignedRecruiterId(SecurityUtils.getLoggedInUserId());
        } else {
            submissions = submissionRepository.findAll();
        }

        List<Map<String, Object>> results = new ArrayList<>();

        for (Submission sub : submissions) {
            Map<String, Object> item = new HashMap<>();
            item.put("submissionCode", sub.getSubmissionCode());
            item.put("vendorId", sub.getVendorId());
            item.put("status", sub.getStatus());
            item.put("createdAt", sub.getCreatedAt() != null ? sub.getCreatedAt().toString() : "");

            candidateRepository.findById(sub.getCandidateId()).ifPresent(c -> {
                item.put("candidateName", c.getName());
            });

            jobRepository.findById(sub.getJobId()).ifPresent(j -> {
                item.put("jobTitle", j.getJobTitle());
            });

            results.add(item);
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Submission reports fetched successfully.", results));
    }

    private List<Job> getScopedJobs() {
        if (SecurityUtils.hasRole("RECRUITER")) {
            return jobRepository.findByAssignedRecruiterId(SecurityUtils.getLoggedInUserId());
        }
        return jobRepository.findAll();
    }

    private List<Submission> getScopedSubmissions() {
        if (SecurityUtils.hasRole("RECRUITER")) {
            return submissionRepository.findByJobAssignedRecruiterId(SecurityUtils.getLoggedInUserId());
        }
        return submissionRepository.findAll();
    }

    private List<Candidate> getScopedCandidates() {
        if (SecurityUtils.hasRole("RECRUITER")) {
            return candidateRepository.findAllByAssignedRecruiterId(
                    SecurityUtils.getLoggedInUserId(),
                    org.springframework.data.domain.Pageable.unpaged()).getContent();
        }
        return candidateRepository.findAll();
    }
}
