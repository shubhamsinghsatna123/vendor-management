package com.vms.resume.controller;

import com.vms.resume.dto.ApiResponse;
import com.vms.resume.dto.ResumeResponse;
import com.vms.resume.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Resume Upload & Retrieval Controller", description = "REST APIs for uploading, downloading and query mappings of candidate resumes")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDOR')")
    @Operation(summary = "Upload a candidate's resume and link it to a Job and Vendor")
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobId") String jobId,
            @RequestParam("vendorId") String vendorId,
            Principal principal,
            HttpServletRequest request) {

        // Vendor validation check: VENDORS can only upload for their own vendor ID
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(vendorId)) {
            throw new AccessDeniedException("Vendors are only allowed to upload resumes under their own Vendor ID profile.");
        }

        log.info("Request received to upload file '{}' for Job '{}' and Vendor '{}'", file.getOriginalFilename(), jobId, vendorId);
        ResumeResponse uploaded = resumeService.uploadResume(file, jobId, vendorId, principal.getName());

        ApiResponse<ResumeResponse> response = ApiResponse.<ResumeResponse>builder()
                .success(true)
                .message("Resume uploaded successfully.")
                .data(uploaded)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{resumeCode}")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDOR')")
    @Operation(summary = "Get resume metadata details by unique resume code")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResumeByCode(
            @PathVariable String resumeCode,
            Principal principal,
            HttpServletRequest request) {

        ResumeResponse resume = resumeService.getResumeByCode(resumeCode);

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(resume.getVendorId())) {
            throw new AccessDeniedException("Access Denied: You do not have permissions to view this candidate profile.");
        }

        ApiResponse<ResumeResponse> response = ApiResponse.<ResumeResponse>builder()
                .success(true)
                .message("Resume details retrieved successfully.")
                .data(resume)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/vendor/{vendorId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDOR')")
    @Operation(summary = "List all resumes uploaded by a specific vendor ID")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getResumesByVendor(
            @PathVariable String vendorId,
            Principal principal,
            HttpServletRequest request) {

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(vendorId)) {
            throw new AccessDeniedException("Access Denied: You can only query your own upload records.");
        }

        List<ResumeResponse> resumes = resumeService.getResumesByVendor(vendorId);

        ApiResponse<List<ResumeResponse>> response = ApiResponse.<List<ResumeResponse>>builder()
                .success(true)
                .message("Vendor resumes retrieved successfully.")
                .data(resumes)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all resumes linked to a specific Job ID (Admin only)")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getResumesByJob(@PathVariable String jobId) {
        List<ResumeResponse> resumes = resumeService.getResumesByJob(jobId);

        ApiResponse<List<ResumeResponse>> response = ApiResponse.<List<ResumeResponse>>builder()
                .success(true)
                .message("Job resumes retrieved successfully.")
                .data(resumes)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{resumeCode}/download")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDOR')")
    @Operation(summary = "Download raw resume file by code")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable String resumeCode,
            Principal principal,
            HttpServletRequest request) {

        ResumeResponse metadata = resumeService.getResumeByCode(resumeCode);

        // Security check
        if (request.isUserInRole("ROLE_VENDOR") && !principal.getName().equalsIgnoreCase(metadata.getVendorId())) {
            throw new AccessDeniedException("Access Denied: You do not have permissions to download this file.");
        }

        byte[] data = resumeService.downloadResumeFile(resumeCode);
        String filename = resumeService.getResumeFileName(resumeCode);

        ByteArrayResource resource = new ByteArrayResource(data);

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (filename.toLowerCase().endsWith(".pdf")) {
            mediaType = MediaType.APPLICATION_PDF;
        } else if (filename.toLowerCase().endsWith(".docx")) {
            mediaType = MediaType.valueOf("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        } else if (filename.toLowerCase().endsWith(".doc")) {
            mediaType = MediaType.valueOf("application/msword");
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }
}
