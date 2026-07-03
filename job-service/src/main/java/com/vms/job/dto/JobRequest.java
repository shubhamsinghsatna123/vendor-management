package com.vms.job.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobRequest {
    @NotBlank(message = "Job Title is required")
    private String jobTitle;

    @NotBlank(message = "Experience is required")
    private String experience;

    @NotBlank(message = "Employment Type is required")
    private String employmentType;

    @NotBlank(message = "Location is required")
    private String location;

    private String budget;
    private String clientName;
    private String priority;

    @NotEmpty(message = "Primary skills are required")
    private List<String> primarySkills;

    private List<String> secondarySkills;

    private List<String> assignedVendorIds;
}
