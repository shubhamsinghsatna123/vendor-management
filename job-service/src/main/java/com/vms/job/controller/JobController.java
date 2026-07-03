package com.vms.job.controller;

import com.vms.job.dto.ApiResponse;
import com.vms.job.dto.JobRequest;
import com.vms.job.dto.JobResponse;
import com.vms.job.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Job Specification Controller", description = "REST APIs for creating, publishing, and querying job details integrated with FastAPI")
public class JobController {

    private final JobService jobService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Create a Job and auto-generate the JD via FastAPI")
    public ResponseEntity<ApiResponse<JobResponse>> createJob(@Valid @RequestBody JobRequest request) {
        log.info("REST Request to create job: '{}'", request.getJobTitle());
        JobResponse response = jobService.createAndGenerateJob(request);

        ApiResponse<JobResponse> apiResponse = ApiResponse.<JobResponse>builder()
                .success(true)
                .message("Job draft created and JD generated successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @GetMapping("/{jobCode}")
    @Operation(summary = "Get Job details by unique job code")
    public ResponseEntity<ApiResponse<JobResponse>> getJobByCode(@PathVariable String jobCode) {
        JobResponse response = jobService.getJobByCode(jobCode);

        ApiResponse<JobResponse> apiResponse = ApiResponse.<JobResponse>builder()
                .success(true)
                .message("Job details retrieved successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "List jobs assigned to the logged-in recruiter")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getMyJobs() {
        return getAllJobs();
    }

    @GetMapping
    @Operation(summary = "List all Job positions")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getAllJobs() {
        List<JobResponse> response = jobService.getAllJobs();

        ApiResponse<List<JobResponse>> apiResponse = ApiResponse.<List<JobResponse>>builder()
                .success(true)
                .message("All jobs retrieved successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @PatchMapping("/{jobCode}/publish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Publish a Job position")
    public ResponseEntity<ApiResponse<JobResponse>> publishJob(@PathVariable String jobCode) {
        JobResponse response = jobService.publishJob(jobCode);

        ApiResponse<JobResponse> apiResponse = ApiResponse.<JobResponse>builder()
                .success(true)
                .message("Job published successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @PutMapping("/{jobCode}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Update an existing Job position draft")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable String jobCode, 
            @Valid @RequestBody JobRequest request) {
        log.info("REST Request to update job: '{}'", jobCode);
        JobResponse response = jobService.updateJob(jobCode, request);

        ApiResponse<JobResponse> apiResponse = ApiResponse.<JobResponse>builder()
                .success(true)
                .message("Job requisition updated successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @DeleteMapping("/{jobCode}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Delete an existing Job position")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable String jobCode) {
        log.info("REST Request to delete job: '{}'", jobCode);
        jobService.deleteJob(jobCode);

        ApiResponse<Void> apiResponse = ApiResponse.<Void>builder()
                .success(true)
                .message("Job requisition deleted successfully.")
                .build();

        return ResponseEntity.ok(apiResponse);
    }

    @PatchMapping("/{jobCode}/close")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RECRUITER')")
    @Operation(summary = "Close a Job position requisition")
    public ResponseEntity<ApiResponse<JobResponse>> closeJob(@PathVariable String jobCode) {
        log.info("REST Request to close job: '{}'", jobCode);
        JobResponse response = jobService.closeJob(jobCode);

        ApiResponse<JobResponse> apiResponse = ApiResponse.<JobResponse>builder()
                .success(true)
                .message("Job requisition closed successfully.")
                .data(response)
                .build();

        return ResponseEntity.ok(apiResponse);
    }
}
