package com.vms.job.service.impl;

import com.vms.job.dto.DashboardStatsDto;
import com.vms.job.entity.Candidate;
import com.vms.job.entity.Job;
import com.vms.job.entity.Submission;
import com.vms.job.repository.CandidateRepository;
import com.vms.job.repository.JobRepository;
import com.vms.job.repository.SubmissionRepository;
import com.vms.job.repository.ClientRepository;
import com.vms.job.service.DashboardService;
import lombok.RequiredArgsConstructor;
import com.vms.job.util.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final JobRepository jobRepository;
    private final CandidateRepository candidateRepository;
    private final SubmissionRepository submissionRepository;
    private final ClientRepository clientRepository;
    private final RestTemplate restTemplate;

    private long fetchRecruiterCount() {
        try {
            HttpHeaders headers = getHeaders();
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<Map> response = restTemplate.exchange(
                "http://localhost:9000/api/users/count?role=RECRUITER",
                HttpMethod.GET,
                entity,
                Map.class
            );
            if (response.getBody() != null && response.getBody().get("count") != null) {
                return ((Number) response.getBody().get("count")).longValue();
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch recruiter count: " + e.getMessage());
        }
        return 0L;
    }

    private long fetchVendorCount() {
        try {
            HttpHeaders headers = getHeaders();
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<Map> response = restTemplate.exchange(
                "http://localhost:9000/api/vendors/count",
                HttpMethod.GET,
                entity,
                Map.class
            );
            if (response.getBody() != null && response.getBody().get("count") != null) {
                return ((Number) response.getBody().get("count")).longValue();
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch vendor count: " + e.getMessage());
        }
        return 0L;
    }

    private HttpHeaders getHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        try {
            jakarta.servlet.http.HttpServletRequest request = 
                ((org.springframework.web.context.request.ServletRequestAttributes) 
                    org.springframework.web.context.request.RequestContextHolder.getRequestAttributes())
                .getRequest();
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null) {
                headers.set("Authorization", authHeader);
            }
        } catch (Exception e) {
            // ignore context lookup failure outside web request threads (e.g. testing)
        }
        return headers;
    }

    private String calculateEstimatedArr() {
        List<Submission> joinedSubmissions = submissionRepository.findByStatus("JOINED");
        long totalArr = 0;
        for (Submission sub : joinedSubmissions) {
            if (sub.getJobId() != null) {
                long budget = jobRepository.findById(sub.getJobId())
                        .map(Job::getBudget)
                        .map(this::parseBudget)
                        .orElse(0L);
                totalArr += budget;
            }
        }
        return "$" + String.format("%,d", totalArr);
    }

    private long parseBudget(String budget) {
        if (budget == null || budget.isBlank()) {
            return 0L;
        }
        String clean = budget.replaceAll("[^\\d]", "");
        if (clean.isEmpty()) {
            return 0L;
        }
        try {
            return Long.parseLong(clean);
        } catch (NumberFormatException e) {
            return 0L;
        }
    }

    @Override
    public DashboardStatsDto getDashboardStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime oneDayAgo = now.minusDays(1);
        LocalDateTime oneWeekAgo = now.minusDays(7);
        LocalDateTime oneMonthAgo = now.minusDays(30);

        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();

        long totalVendors = 0;
        long totalRecruiters = 0;
        long totalClients = 0;
        String arrRevenue = "$0";

        long totalJobs;
        long activeJobs;
        long closedJobs;
        long totalCandidates;
        long duplicateCandidates;
        long todayUploads;
        long weeklyUploads;
        long monthlyUploads;

        List<Job> rawJobs;
        List<Candidate> rawCandidates;
        List<Submission> rawSubmissions;

        if ("VENDOR".equalsIgnoreCase(role)) {
            // Vendor statistics
            totalVendors = 1;
            totalRecruiters = fetchRecruiterCount();
            totalClients = clientRepository.count();
            arrRevenue = calculateEstimatedArr();

            totalJobs = jobRepository.countByStatus("PUBLISHED");
            activeJobs = totalJobs;
            closedJobs = 0;

            totalCandidates = candidateRepository.findAllByVendorId(username, org.springframework.data.domain.Pageable.unpaged()).getTotalElements();
            duplicateCandidates = submissionRepository.countByVendorIdAndStatus(username, "DUPLICATE");

            todayUploads = submissionRepository.countByVendorIdAndCreatedAtAfter(username, oneDayAgo);
            weeklyUploads = submissionRepository.countByVendorIdAndCreatedAtAfter(username, oneWeekAgo);
            monthlyUploads = submissionRepository.countByVendorIdAndCreatedAtAfter(username, oneMonthAgo);

            rawJobs = jobRepository.findAllByStatus("PUBLISHED");
            rawCandidates = candidateRepository.findTop10ByVendorId(username);
            rawSubmissions = submissionRepository.findTop10ByVendorIdOrderByCreatedAtDesc(username);
        } else if ("RECRUITER".equalsIgnoreCase(role)) {
            String recruiterId = SecurityUtils.getLoggedInUserId();
            totalRecruiters = fetchRecruiterCount();
            totalClients = clientRepository.count();
            arrRevenue = calculateEstimatedArr();

            totalJobs = jobRepository.countByAssignedRecruiterId(recruiterId);
            activeJobs = jobRepository.countByAssignedRecruiterIdAndStatus(recruiterId, "PUBLISHED");
            closedJobs = jobRepository.countByAssignedRecruiterIdAndStatus(recruiterId, "CLOSED");
            totalCandidates = candidateRepository.findAllByAssignedRecruiterId(recruiterId, org.springframework.data.domain.Pageable.unpaged()).getTotalElements();
            duplicateCandidates = submissionRepository.countByJobAssignedRecruiterIdAndStatus(recruiterId, "DUPLICATE");

            List<String> distinctVendors = submissionRepository.findDistinctVendorIdsByJobAssignedRecruiterId(recruiterId);
            totalVendors = distinctVendors != null ? distinctVendors.size() : 0;

            todayUploads = submissionRepository.countByJobAssignedRecruiterIdAndCreatedAtAfter(recruiterId, oneDayAgo);
            weeklyUploads = submissionRepository.countByJobAssignedRecruiterIdAndCreatedAtAfter(recruiterId, oneWeekAgo);
            monthlyUploads = submissionRepository.countByJobAssignedRecruiterIdAndCreatedAtAfter(recruiterId, oneMonthAgo);

            rawJobs = jobRepository.findTop10ByAssignedRecruiterIdOrderByIdDesc(recruiterId);
            rawCandidates = candidateRepository.findTop10ByAssignedRecruiterId(recruiterId);
            rawSubmissions = submissionRepository.findTop10ByJobAssignedRecruiterIdOrderByCreatedAtDesc(recruiterId);
        } else {
            // Global statistics (Admin/Super Admin)
            totalVendors = fetchVendorCount();
            totalRecruiters = fetchRecruiterCount();
            totalClients = clientRepository.count();
            arrRevenue = calculateEstimatedArr();

            totalJobs = jobRepository.count();
            activeJobs = jobRepository.countByStatus("PUBLISHED");
            closedJobs = jobRepository.countByStatus("CLOSED");
            totalCandidates = candidateRepository.count();
            duplicateCandidates = submissionRepository.countByStatus("DUPLICATE");

            todayUploads = submissionRepository.countByCreatedAtAfter(oneDayAgo);
            weeklyUploads = submissionRepository.countByCreatedAtAfter(oneWeekAgo);
            monthlyUploads = submissionRepository.countByCreatedAtAfter(oneMonthAgo);

            rawJobs = jobRepository.findTop10ByOrderByIdDesc();
            rawCandidates = candidateRepository.findTop10ByOrderByIdDesc();
            rawSubmissions = submissionRepository.findTop10ByOrderByCreatedAtDesc();
        }

        List<DashboardStatsDto.JobSummary> recentJobs = rawJobs.stream()
                .map(j -> DashboardStatsDto.JobSummary.builder()
                        .jobCode(j.getJobCode())
                        .jobTitle(j.getJobTitle())
                        .clientName(j.getClientName())
                        .status(j.getStatus())
                        .createdAt(j.getCreatedAt() != null ? j.getCreatedAt().toString() : "")
                        .build())
                .collect(Collectors.toList());

        List<DashboardStatsDto.CandidateSummary> recentCandidates = rawCandidates.stream()
                .map(c -> DashboardStatsDto.CandidateSummary.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .email(c.getEmail())
                        .phone(c.getPhone())
                        .primarySkills(c.getPrimarySkills() != null ? String.join(", ", c.getPrimarySkills()) : "")
                        .build())
                .collect(Collectors.toList());

        List<DashboardStatsDto.SubmissionSummary> recentUploads = new ArrayList<>();
        List<DashboardStatsDto.ActivityItem> activityTimeline = new ArrayList<>();

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        for (Submission sub : rawSubmissions) {
            String candidateName = "Unknown Candidate";
            String jobTitle = "Unknown Job";
            
            if (sub.getCandidateId() != null) {
                candidateName = candidateRepository.findById(sub.getCandidateId())
                        .map(Candidate::getName).orElse("Unknown Candidate");
            }
            if (sub.getJobId() != null) {
                jobTitle = jobRepository.findById(sub.getJobId())
                        .map(Job::getJobTitle).orElse("Unknown Job");
            }

            recentUploads.add(DashboardStatsDto.SubmissionSummary.builder()
                    .submissionCode(sub.getSubmissionCode())
                    .candidateName(candidateName)
                    .jobTitle(jobTitle)
                    .vendorId(sub.getVendorId())
                    .status(sub.getStatus())
                    .createdAt(sub.getCreatedAt() != null ? sub.getCreatedAt().toString() : "")
                    .build());

            // Build activity items
            String timeStr = sub.getCreatedAt() != null ? sub.getCreatedAt().format(dtf) : now.format(dtf);
            String title = "DUPLICATE".equals(sub.getStatus()) ? "Duplicate Warning" : "Candidate Submitted";
            String desc = "DUPLICATE".equals(sub.getStatus()) ? 
                    "Candidate " + candidateName + " submitted by vendor " + sub.getVendorId() + " was flagged as duplicate." :
                    "Vendor " + sub.getVendorId() + " submitted candidate " + candidateName + " for " + jobTitle + ".";
            
            activityTimeline.add(DashboardStatsDto.ActivityItem.builder()
                    .title(title)
                    .description(desc)
                    .type(sub.getStatus())
                    .timestamp(timeStr)
                    .build());
        }

        // Job Status Chart Mapping
        Map<String, Long> chartJobStatus = new HashMap<>();
        chartJobStatus.put("PUBLISHED", activeJobs);
        chartJobStatus.put("DRAFT", totalJobs - activeJobs - closedJobs);
        chartJobStatus.put("CLOSED", closedJobs);

        // Vendor Performance Mapping
        Map<String, Long> chartVendorPerformance = new HashMap<>();
        if ("VENDOR".equalsIgnoreCase(role)) {
            chartVendorPerformance.put(username, totalCandidates);
        } else {
            for (Submission s : rawSubmissions) {
                if (s.getVendorId() != null) {
                    chartVendorPerformance.put(s.getVendorId(), 
                            chartVendorPerformance.getOrDefault(s.getVendorId(), 0L) + 1L);
                }
            }
        }

        // Candidate Upload Trend (Recent days)
        Map<String, Long> chartCandidateUploadTrend = new HashMap<>();
        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("EEE");
        for (int i = 6; i >= 0; i--) {
            String dayName = now.minusDays(i).format(dayFormatter);
            chartCandidateUploadTrend.put(dayName, 0L);
        }
        for (Submission s : rawSubmissions) {
            if (s.getCreatedAt() != null) {
                String dayName = s.getCreatedAt().format(dayFormatter);
                if (chartCandidateUploadTrend.containsKey(dayName)) {
                    chartCandidateUploadTrend.put(dayName, chartCandidateUploadTrend.get(dayName) + 1);
                }
            }
        }

        return DashboardStatsDto.builder()
                .totalVendors(totalVendors)
                .totalJobs(totalJobs)
                .activeJobs(activeJobs)
                .closedJobs(closedJobs)
                .totalCandidates(totalCandidates)
                .duplicateCandidates(duplicateCandidates)
                .todayUploads(todayUploads)
                .weeklyUploads(weeklyUploads)
                .monthlyUploads(monthlyUploads)
                .totalRecruiters(totalRecruiters)
                .totalClients(totalClients)
                .arrRevenue(arrRevenue)
                .recentJobs(recentJobs)
                .recentCandidates(recentCandidates)
                .recentUploads(recentUploads)
                .activityTimeline(activityTimeline)
                .chartJobStatus(chartJobStatus)
                .chartVendorPerformance(chartVendorPerformance)
                .chartCandidateUploadTrend(chartCandidateUploadTrend)
                .build();
    }
}
