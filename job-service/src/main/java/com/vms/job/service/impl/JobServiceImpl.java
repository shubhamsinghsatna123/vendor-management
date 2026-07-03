package com.vms.job.service.impl;

import com.vms.job.client.JDGeneratorClient;
import com.vms.job.dto.JobGenerationRequest;
import com.vms.job.dto.JobGenerationResponse;
import com.vms.job.dto.JobRequest;
import com.vms.job.dto.JobResponse;
import com.vms.job.entity.Job;
import com.vms.job.exception.ResourceNotFoundException;
import com.vms.job.repository.JobRepository;
import com.vms.job.service.JobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.vms.job.util.SecurityUtils;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final JDGeneratorClient jdGeneratorClient;
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    public JobResponse createAndGenerateJob(JobRequest request) {
        log.info("Request received to create job and trigger FastAPI generator: '{}'", request.getJobTitle());
        String role = SecurityUtils.getLoggedInRole();
        String recruiterId = SecurityUtils.getLoggedInUserId();

        // 1. Map to JobGenerationRequest to call FastAPI client
        JobGenerationRequest genReq = JobGenerationRequest.builder()
                .jobTitle(request.getJobTitle())
                .experience(request.getExperience())
                .employmentType(request.getEmploymentType())
                .location(request.getLocation())
                .budget(request.getBudget())
                .clientName(request.getClientName())
                .priority(request.getPriority())
                .primarySkills(request.getPrimarySkills())
                .secondarySkills(request.getSecondarySkills())
                .build();

        // 2. Delegate to client (which handles retry and timeout logic)
        JobGenerationResponse genRes = jdGeneratorClient.generateJobDescription(genReq);

        // 3. Build entity mapping
        String jobCode = generateUniqueJobCode();
        Job job = Job.builder()
                .jobCode(jobCode)
                .jobTitle(request.getJobTitle())
                .experience(request.getExperience())
                .employmentType(request.getEmploymentType())
                .location(request.getLocation())
                .budget(request.getBudget())
                .clientName(request.getClientName())
                .priority(request.getPriority())
                .primarySkills(request.getPrimarySkills())
                .secondarySkills(request.getSecondarySkills())
                .summary(genRes.getSummary())
                .responsibilities(genRes.getResponsibilities())
                .requiredSkills(genRes.getRequiredSkills())
                .preferredSkills(genRes.getPreferredSkills())
                .qualification(genRes.getQualification())
                .benefits(genRes.getBenefits())
                .status("DRAFT")
                .assignedRecruiterId("RECRUITER".equalsIgnoreCase(role) ? recruiterId : null)
                .assignedVendorIds(request.getAssignedVendorIds())
                .build();

        Job savedJob = jobRepository.save(job);
        log.info("Job successfully generated and stored in database with Code: '{}'", savedJob.getJobCode());

        return mapToResponse(savedJob);
    }

    @Override
    public JobResponse getJobByCode(String jobCode) {
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with code: " + jobCode));

        String role = SecurityUtils.getLoggedInRole();
        if ("VENDOR".equalsIgnoreCase(role)) {
            if (!"PUBLISHED".equals(job.getStatus()) || job.getAssignedVendorIds() == null || !job.getAssignedVendorIds().contains(SecurityUtils.getLoggedInUsername())) {
                throw new org.springframework.security.access.AccessDeniedException("Access denied: You are not assigned to this job.");
            }
        }
        assertRecruiterOwns(job);

        return mapToResponse(job);
    }

    @Override
    public List<JobResponse> getAllJobs() {
        String role = SecurityUtils.getLoggedInRole();
        List<Job> jobs;
        if ("VENDOR".equalsIgnoreCase(role)) {
            String vendorEmail = SecurityUtils.getLoggedInUsername();
            jobs = jobRepository.findAllByStatus("PUBLISHED").stream()
                    .filter(j -> j.getAssignedVendorIds() != null && j.getAssignedVendorIds().contains(vendorEmail))
                    .collect(Collectors.toList());
        } else if ("RECRUITER".equalsIgnoreCase(role)) {
            jobs = jobRepository.findByAssignedRecruiterId(SecurityUtils.getLoggedInUserId());
        } else {
            jobs = jobRepository.findAll();
        }
        return jobs.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public JobResponse publishJob(String jobCode) {
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with code: " + jobCode));
        assertRecruiterOwns(job);
        job.setStatus("PUBLISHED");
        Job updated = jobRepository.save(job);
        log.info("Published Job Code: '{}'", updated.getJobCode());
        return mapToResponse(updated);
    }

    private String generateUniqueJobCode() {
        String code;
        boolean exists;
        do {
            int randomNum = 100000 + secureRandom.nextInt(900000);
            code = "JOB-" + randomNum;
            exists = jobRepository.findByJobCode(code).isPresent();
        } while (exists);
        return code;
    }

    @Override
    public JobResponse updateJob(String jobCode, JobRequest request) {
        log.info("Request received to update job code: '{}'", jobCode);
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with code: " + jobCode));
        assertRecruiterOwns(job);

        job.setJobTitle(request.getJobTitle());
        job.setExperience(request.getExperience());
        job.setEmploymentType(request.getEmploymentType());
        job.setLocation(request.getLocation());
        job.setBudget(request.getBudget());
        job.setClientName(request.getClientName());
        job.setPriority(request.getPriority());
        job.setPrimarySkills(request.getPrimarySkills());
        job.setSecondarySkills(request.getSecondarySkills());
        job.setAssignedVendorIds(request.getAssignedVendorIds());

        Job saved = jobRepository.save(job);
        return mapToResponse(saved);
    }

    @Override
    public void deleteJob(String jobCode) {
        log.info("Request received to delete job code: '{}'", jobCode);
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with code: " + jobCode));
        assertRecruiterOwns(job);
        jobRepository.delete(job);
    }

    @Override
    public JobResponse closeJob(String jobCode) {
        log.info("Request received to close job code: '{}'", jobCode);
        Job job = jobRepository.findByJobCode(jobCode)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with code: " + jobCode));
        assertRecruiterOwns(job);
        job.setStatus("CLOSED");
        Job saved = jobRepository.save(job);
        return mapToResponse(saved);
    }

    private JobResponse mapToResponse(Job job) {
        return JobResponse.builder()
                .id(job.getId())
                .jobCode(job.getJobCode())
                .jobTitle(job.getJobTitle())
                .experience(job.getExperience())
                .employmentType(job.getEmploymentType())
                .location(job.getLocation())
                .budget(job.getBudget())
                .clientName(job.getClientName())
                .priority(job.getPriority())
                .primarySkills(job.getPrimarySkills())
                .secondarySkills(job.getSecondarySkills())
                .summary(job.getSummary())
                .responsibilities(job.getResponsibilities())
                .requiredSkills(job.getRequiredSkills())
                .preferredSkills(job.getPreferredSkills())
                .qualification(job.getQualification())
                .benefits(job.getBenefits())
                .status(job.getStatus())
                .assignedRecruiterId(job.getAssignedRecruiterId())
                .assignedVendorIds(job.getAssignedVendorIds())
                .createdAt(job.getCreatedAt())
                .build();
    }

    private void assertRecruiterOwns(Job job) {
        if (!SecurityUtils.hasRole("RECRUITER")) {
            return;
        }
        String recruiterId = SecurityUtils.getLoggedInUserId();
        if (recruiterId == null || !recruiterId.equals(job.getAssignedRecruiterId())) {
            throw new AccessDeniedException("Access denied: job is not assigned to the logged-in recruiter.");
        }
    }
}
