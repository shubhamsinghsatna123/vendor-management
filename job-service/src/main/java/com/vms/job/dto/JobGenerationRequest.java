package com.vms.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobGenerationRequest {
    private String jobTitle;
    private String experience;
    private String employmentType;
    private String location;
    private String budget;
    private String clientName;
    private String priority;
    private List<String> primarySkills;
    private List<String> secondarySkills;
}
