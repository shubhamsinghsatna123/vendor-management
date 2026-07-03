package com.vms.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobResponse {
    private Long id;
    private String jobCode;
    private String jobTitle;
    private String experience;
    private String employmentType;
    private String location;
    private String budget;
    private String clientName;
    private String priority;
    private List<String> primarySkills;
    private List<String> secondarySkills;
    private String summary;
    private List<String> responsibilities;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private String qualification;
    private List<String> benefits;
    private String status;
    private String assignedRecruiterId;
    private List<String> assignedVendorIds;
    private LocalDateTime createdAt;
}
