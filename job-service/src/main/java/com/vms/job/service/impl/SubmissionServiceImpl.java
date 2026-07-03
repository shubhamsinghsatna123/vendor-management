package com.vms.job.service.impl;

import com.vms.job.client.ResumeParserClient;
import com.vms.job.dto.ResumeParseResponse;
import com.vms.job.dto.SubmissionResponse;
import com.vms.job.entity.Candidate;
import com.vms.job.entity.Job;
import com.vms.job.entity.Submission;
import com.vms.job.exception.ResourceNotFoundException;
import com.vms.job.repository.CandidateRepository;
import com.vms.job.repository.JobRepository;
import com.vms.job.repository.SubmissionRepository;
import com.vms.job.service.SubmissionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.vms.job.util.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubmissionServiceImpl implements SubmissionService {

    private final JobRepository jobRepository;
    private final CandidateRepository candidateRepository;
    private final SubmissionRepository submissionRepository;
    private final ResumeParserClient resumeParserClient;
    private final com.vms.job.service.NotificationClient notificationClient;
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional
    public SubmissionResponse createSubmission(byte[] fileBytes, String filename, String jobCode, String vendorId, String resumeCode) {
        log.info("Starting candidate submission pipeline. JobCode: '{}', Vendor: '{}', ResumeCode: '{}'", jobCode, vendorId, resumeCode);

        // 1. Fetch associated job
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with Job Code: " + jobCode));

        // 2. Parse resume using Python FastAPI service
        ResumeParseResponse parsed = resumeParserClient.parseResume(fileBytes, filename, vendorId);
        log.info("FASTAPI parsed candidate details: Name='{}', Email='{}'", parsed.getName(), parsed.getEmail());

        // 3. Extract/format education
        StringBuilder eduBuilder = new StringBuilder();
        if (parsed.getEducation() != null) {
            for (var edu : parsed.getEducation()) {
                eduBuilder.append(edu.getDegree()).append(" (")
                          .append(edu.getCollege() != null ? edu.getCollege() : edu.getUniversity())
                          .append("), ");
            }
        }
        String educationText = eduBuilder.toString();
        if (educationText.endsWith(", ")) {
            educationText = educationText.substring(0, educationText.length() - 2);
        }

        // 4. Duplicate Check BEFORE saving/updating candidate
        boolean isDuplicate = false;
        String duplicateReason = null;
        Candidate candidate = null;

        // Check 1: Email (ignore empty or null)
        if (parsed.getEmail() != null && !parsed.getEmail().trim().isEmpty()) {
            Optional<Candidate> dup = candidateRepository.findByEmail(parsed.getEmail().trim());
            if (dup.isPresent()) {
                isDuplicate = true;
                duplicateReason = "Candidate email '" + parsed.getEmail().trim() + "' already exists in the system.";
                candidate = dup.get();
                log.info("Duplicate check flagged by email: {}", parsed.getEmail());
            }
        }

        // Check 2: Phone (ignore empty or null)
        if (!isDuplicate && parsed.getPhone() != null && !parsed.getPhone().trim().isEmpty()) {
            Optional<Candidate> dup = candidateRepository.findByPhone(parsed.getPhone().trim());
            if (dup.isPresent()) {
                isDuplicate = true;
                duplicateReason = "Candidate phone number '" + parsed.getPhone().trim() + "' already exists in the system.";
                candidate = dup.get();
                log.info("Duplicate check flagged by phone: {}", parsed.getPhone());
            }
        }

        // Check 3: Name + Experience (ignore empty or null)
        if (!isDuplicate && parsed.getName() != null && !parsed.getName().trim().isEmpty()
                && parsed.getExperience() != null && !parsed.getExperience().trim().isEmpty()) {
            Optional<Candidate> dup = candidateRepository.findByNameIgnoreCaseAndExperience(parsed.getName().trim(), parsed.getExperience().trim());
            if (dup.isPresent()) {
                isDuplicate = true;
                duplicateReason = "Candidate with name '" + parsed.getName().trim() + "' and experience level '" + parsed.getExperience().trim() + "' already exists.";
                candidate = dup.get();
                log.info("Duplicate check flagged by Name + Experience: {} ({})", parsed.getName(), parsed.getExperience());
            }
        }

        String status = "SUBMITTED";
        if (isDuplicate) {
            status = "DUPLICATE";
        } else {
            // Save Candidate since it is unique
            candidate = Candidate.builder()
                    .name(parsed.getName())
                    .email(parsed.getEmail())
                    .phone(parsed.getPhone())
                    .experience(parsed.getExperience())
                    .currentCompany(parsed.getCurrent_company())
                    .designation(parsed.getDesignation())
                    .summary(parsed.getSummary())
                    .primarySkills(parsed.getSkills() != null ? parsed.getSkills().getPrimary_skills() : List.of())
                    .education(educationText)
                    .build();
            candidate = candidateRepository.save(candidate);
            log.info("Created new unique candidate record: Candidate ID: {}", candidate.getId());
        }

        // Internal safety double-submission check: check if this vendor already submitted this candidate to this job
        if (!isDuplicate && candidate != null) {
            Optional<Submission> selfDuplicate = submissionRepository.findByJobIdAndCandidateId(job.getId(), candidate.getId());
            if (selfDuplicate.isPresent()) {
                status = "DUPLICATE";
                duplicateReason = "Candidate already submitted by you for this job posting.";
                log.warn("Candidate already submitted to this job by vendor: {}", vendorId);
            }
        }

        // 5. Create Submission
        String submissionCode = generateUniqueSubmissionCode();
        Submission submission = Submission.builder()
                .submissionCode(submissionCode)
                .jobId(job.getId())
                .candidateId(candidate != null ? candidate.getId() : -1L)
                .vendorId(vendorId)
                .resumeCode(resumeCode)
                .status(status)
                .duplicateReason(duplicateReason)
                .build();

        Submission saved = submissionRepository.save(submission);
        log.info("Saved candidate submission. Code: '{}', Status: '{}'", saved.getSubmissionCode(), saved.getStatus());

        try {
            String candidateName = candidate != null ? candidate.getName() : parsed.getName();
            if ("DUPLICATE".equals(status)) {
                notificationClient.createNotification(vendorId, "Duplicate Profile Flagged", 
                        "Candidate " + candidateName + " flagged as DUPLICATE for job " + job.getJobTitle() + ". Reason: " + duplicateReason);
                notificationClient.createNotification("admin", "Duplicate Submission Alert", 
                        "Vendor " + vendorId + " submitted duplicate profile " + candidateName + " for job " + job.getJobTitle());
            } else {
                notificationClient.createNotification(vendorId, "Submission Completed", 
                        "Candidate " + candidateName + " successfully submitted for job " + job.getJobTitle() + " with code " + submissionCode);
                notificationClient.createNotification("admin", "New Candidate Submitted", 
                        "Vendor " + vendorId + " submitted candidate " + candidateName + " for job " + job.getJobTitle());
            }
        } catch (Exception ex) {
            log.error("Failed to generate user notification logs: {}", ex.getMessage());
        }

        return mapToResponse(saved, job, candidate);
    }

    @Override
    public SubmissionResponse getSubmissionByCode(String submissionCode) {
        Submission sub = submissionRepository.findBySubmissionCode(submissionCode)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with code: " + submissionCode));

        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();
        if ("VENDOR".equalsIgnoreCase(role) && !username.equalsIgnoreCase(sub.getVendorId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access Denied: You do not have permissions to view this submission details.");
        }

        Job job = jobRepository.findById(sub.getJobId()).orElse(null);
        if ("RECRUITER".equalsIgnoreCase(role) && (job == null || !SecurityUtils.getLoggedInUserId().equals(job.getAssignedRecruiterId()))) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied: submission is not attached to this recruiter's jobs.");
        }
        Candidate candidate = candidateRepository.findById(sub.getCandidateId()).orElse(null);
        return mapToResponse(sub, job, candidate);
    }

    @Override
    public List<SubmissionResponse> getSubmissionsByVendor(String vendorId) {
        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();
        if ("VENDOR".equalsIgnoreCase(role) && !username.equalsIgnoreCase(vendorId)) {
            throw new org.springframework.security.access.AccessDeniedException("Access Denied: You do not have permissions to view these submissions.");
        }

        return submissionRepository.findByVendorId(vendorId).stream()
                .map(sub -> {
                    Job job = jobRepository.findById(sub.getJobId()).orElse(null);
                    Candidate candidate = candidateRepository.findById(sub.getCandidateId()).orElse(null);
                    return mapToResponse(sub, job, candidate);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<SubmissionResponse> getSubmissionsByJob(String jobCode) {
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with Job Code: " + jobCode));
        
        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();

        List<Submission> submissions;
        if ("VENDOR".equalsIgnoreCase(role)) {
            submissions = submissionRepository.findByJobIdAndVendorId(job.getId(), username);
        } else if ("RECRUITER".equalsIgnoreCase(role)) {
            if (!SecurityUtils.getLoggedInUserId().equals(job.getAssignedRecruiterId())) {
                throw new org.springframework.security.access.AccessDeniedException("Access denied: job is not assigned to the logged-in recruiter.");
            }
            submissions = submissionRepository.findByJobId(job.getId());
        } else {
            submissions = submissionRepository.findByJobId(job.getId());
        }

        return submissions.stream()
                .map(sub -> {
                    Candidate candidate = candidateRepository.findById(sub.getCandidateId()).orElse(null);
                    return mapToResponse(sub, job, candidate);
                })
                .collect(Collectors.toList());
    }

    private String generateUniqueSubmissionCode() {
        String code;
        boolean exists;
        do {
            int randomNum = 100000 + secureRandom.nextInt(900000);
            code = "SUB-" + randomNum;
            exists = submissionRepository.findBySubmissionCode(code).isPresent();
        } while (exists);
        return code;
    }

    private SubmissionResponse mapToResponse(Submission sub, Job job, Candidate candidate) {
        String duplicateReason = sub.getDuplicateReason();
        String role = SecurityUtils.getLoggedInRole();
        if ("VENDOR".equalsIgnoreCase(role) && duplicateReason != null && !duplicateReason.isEmpty()) {
            duplicateReason = "Candidate has already been submitted.";
        }

        return SubmissionResponse.builder()
                .id(sub.getId())
                .submissionCode(sub.getSubmissionCode())
                .jobCode(job != null ? job.getJobCode() : null)
                .jobTitle(job != null ? job.getJobTitle() : "Unknown Job")
                .candidateName(candidate != null ? candidate.getName() : "Unknown Candidate")
                .candidateEmail(candidate != null ? candidate.getEmail() : "Unknown Email")
                .vendorId(sub.getVendorId())
                .resumeCode(sub.getResumeCode())
                .status(sub.getStatus())
                .duplicateReason(duplicateReason)
                .createdAt(sub.getCreatedAt())
                .build();
    }

    @Override
    @Transactional
    public SubmissionResponse updateSubmissionStatus(String submissionCode, String status, String notes) {
        Submission sub = submissionRepository.findBySubmissionCode(submissionCode)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with code: " + submissionCode));

        String oldStatus = sub.getStatus();
        String targetStatus = status.toUpperCase().trim();

        // Security check: Only Admin or Recruiter can change submission status
        String role = SecurityUtils.getLoggedInRole();
        if (!"ADMIN".equalsIgnoreCase(role) && !"RECRUITER".equalsIgnoreCase(role)) {
            throw new org.springframework.security.access.AccessDeniedException("Access Denied: Only Admins or Recruiters can change candidate submission status.");
        }

        // Apply state transition checks if needed (optional but good practice)
        sub.setStatus(targetStatus);
        if (notes != null && !notes.isBlank()) {
            sub.setDuplicateReason(notes);
        }

        Submission saved = submissionRepository.save(sub);

        // Dispatch notifications
        try {
            Job job = jobRepository.findById(sub.getJobId()).orElse(null);
            String jobTitle = job != null ? job.getJobTitle() : "Job Requisition";

            // 1. Notify the vendor who submitted the candidate
            notificationClient.createNotification(sub.getVendorId(), "Candidate Status Transition",
                    "Candidate submission for job '" + jobTitle + "' has been updated to " + targetStatus + ".");

            // 2. Notify the Recruiter/Admins
            notificationClient.createNotification("admin", "ATS Submission Advanced",
                    "Submission " + submissionCode + " updated from " + oldStatus + " to " + targetStatus + ".");
        } catch (Exception e) {
            log.error("Failed to propagate ATS status notifications: {}", e.getMessage());
        }

        Candidate candidate = candidateRepository.findById(sub.getCandidateId()).orElse(null);
        Job job = jobRepository.findById(sub.getJobId()).orElse(null);

        return mapToResponse(saved, job, candidate);
    }
}
