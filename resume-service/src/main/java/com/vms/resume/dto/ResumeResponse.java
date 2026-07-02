package com.vms.resume.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeResponse {
    private Long id;
    private String resumeCode;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String vendorId;
    private String jobId;
    private LocalDateTime uploadDate;
    private String uploadedBy;
}
