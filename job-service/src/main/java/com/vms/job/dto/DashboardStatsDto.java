package com.vms.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private long totalVendors;
    private long totalJobs;
    private long activeJobs;
    private long closedJobs;
    private long totalCandidates;
    private long duplicateCandidates;
    private long todayUploads;
    private long weeklyUploads;
    private long monthlyUploads;
    private long totalRecruiters;
    private long totalClients;
    private String arrRevenue;
    
    private List<JobSummary> recentJobs;
    private List<CandidateSummary> recentCandidates;
    private List<SubmissionSummary> recentUploads;
    private List<ActivityItem> activityTimeline;
    
    private Map<String, Long> chartJobStatus;
    private Map<String, Long> chartVendorPerformance;
    private Map<String, Long> chartCandidateUploadTrend;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobSummary {
        private String jobCode;
        private String jobTitle;
        private String clientName;
        private String status;
        private String createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateSummary {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String primarySkills;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmissionSummary {
        private String submissionCode;
        private String candidateName;
        private String jobTitle;
        private String vendorId;
        private String status;
        private String createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActivityItem {
        private String title;
        private String description;
        private String type; // JOB, CANDIDATE, SUBMISSION, DUPLICATE
        private String timestamp;
    }
}
