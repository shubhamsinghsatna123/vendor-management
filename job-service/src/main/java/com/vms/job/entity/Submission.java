package com.vms.job.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "submissions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "submission_code", unique = true, nullable = false, length = 50)
    private String submissionCode;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    @Column(name = "candidate_id", nullable = false)
    private Long candidateId;

    @Column(name = "vendor_id", nullable = false, length = 50)
    private String vendorId;

    @Column(name = "resume_code", nullable = false, length = 50)
    private String resumeCode;

    @Column(name = "status", nullable = false, length = 50)
    private String status;

    @Column(name = "duplicate_reason", length = 500)
    private String duplicateReason;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}
