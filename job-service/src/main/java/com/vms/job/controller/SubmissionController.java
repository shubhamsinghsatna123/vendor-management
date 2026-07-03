package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.dto.SubmissionResponse;
import com.vms.job.service.SubmissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Candidate Submission Controller", description = "REST APIs for uploading candidate resume files and creating job application submissions")
public class SubmissionController {

    private final SubmissionService submissionService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'VENDOR')")
    @Operation(summary = "Submit a candidate for a Job position by uploading their resume and linking it to an uploaded resumeCode")
    public ResponseEntity<ApiResponse<SubmissionResponse>> submitCandidate(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobCode") String jobCode,
            @RequestParam("vendorId") String vendorId,
            @RequestParam("resumeCode") String resumeCode,
            Principal principal,
            HttpServletRequest request) {

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(vendorId)) {
            throw new AccessDeniedException("Vendors are only allowed to submit candidates under their own Vendor ID.");
        }

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.<SubmissionResponse>builder()
                            .success(false)
                            .message("Cannot upload empty file.")
                            .build()
            );
        }

        log.info("REST request to submit candidate. File: '{}', JobCode: '{}', Vendor: '{}'", file.getOriginalFilename(), jobCode, vendorId);

        try {
            SubmissionResponse response = submissionService.createSubmission(
                    file.getBytes(),
                    file.getOriginalFilename(),
                    jobCode,
                    vendorId,
                    resumeCode
            );

            ApiResponse<SubmissionResponse> apiResponse = ApiResponse.<SubmissionResponse>builder()
                    .success(true)
                    .message("Candidate submission processed.")
                    .data(response)
                    .build();

            return ResponseEntity.ok(apiResponse);

        } catch (IOException ex) {
            log.error("Failed to read uploaded file: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    ApiResponse.<SubmissionResponse>builder()
                            .success(false)
                            .message("Could not read file details: " + ex.getMessage())
                            .build()
            );
        }
    }

    @GetMapping("/{submissionCode}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'VENDOR', 'RECRUITER')")
    @Operation(summary = "Get Candidate Submission details by unique submission code")
    public ResponseEntity<ApiResponse<SubmissionResponse>> getSubmissionByCode(
            @PathVariable String submissionCode,
            Principal principal,
            HttpServletRequest request) {

        SubmissionResponse sub = submissionService.getSubmissionByCode(submissionCode);

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(sub.getVendorId())) {
            throw new AccessDeniedException("Access Denied: You do not have permissions to view this submission details.");
        }

        ApiResponse<SubmissionResponse> apiResponse = ApiResponse.<SubmissionResponse>builder()
                .success(true)
                .message("Submission details retrieved successfully.")
                .data(sub)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @GetMapping("/vendor/{vendorId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'VENDOR')")
    @Operation(summary = "List all Candidate Submissions uploaded by a specific vendor ID")
    public ResponseEntity<ApiResponse<List<SubmissionResponse>>> getSubmissionsByVendor(
            @PathVariable String vendorId,
            Principal principal,
            HttpServletRequest request) {

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(vendorId)) {
            throw new AccessDeniedException("Access Denied: You can only query your own submission records.");
        }

        List<SubmissionResponse> subs = submissionService.getSubmissionsByVendor(vendorId);

        ApiResponse<List<SubmissionResponse>> apiResponse = ApiResponse.<List<SubmissionResponse>>builder()
                .success(true)
                .message("Vendor submissions retrieved successfully.")
                .data(subs)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @GetMapping("/job/{jobCode}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "List all Candidate Submissions uploaded against a specific Job (Admin/Recruiter only)")
    public ResponseEntity<ApiResponse<List<SubmissionResponse>>> getSubmissionsByJob(@PathVariable String jobCode) {
        List<SubmissionResponse> subs = submissionService.getSubmissionsByJob(jobCode);

        ApiResponse<List<SubmissionResponse>> apiResponse = ApiResponse.<List<SubmissionResponse>>builder()
                .success(true)
                .message("Job submissions retrieved successfully.")
                .data(subs)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @PatchMapping("/{submissionCode}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Update candidate submission status workflow state")
    public ResponseEntity<ApiResponse<SubmissionResponse>> updateSubmissionStatus(
            @PathVariable String submissionCode,
            @RequestParam("status") String status,
            @RequestParam(value = "notes", required = false) String notes) {
        
        SubmissionResponse response = submissionService.updateSubmissionStatus(submissionCode, status, notes);

        ApiResponse<SubmissionResponse> apiResponse = ApiResponse.<SubmissionResponse>builder()
                .success(true)
                .message("Submission workflow state updated to " + status)
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }
}
