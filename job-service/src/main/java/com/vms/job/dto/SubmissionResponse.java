package com.vms.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionResponse {
    private Long id;
    private String submissionCode;
    private String jobCode;
    private String jobTitle;
    private String candidateName;
    private String candidateEmail;
    private String vendorId;
    private String resumeCode;
    private String status;
    private String duplicateReason;
    private LocalDateTime createdAt;
}
