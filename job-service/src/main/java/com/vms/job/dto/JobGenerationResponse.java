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
public class JobGenerationResponse {
    private String id;
    private String summary;
    private List<String> responsibilities;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private String qualification;
    private String experience;
    private List<String> benefits;
    private String aboutClient;
    private String equalOpportunityStatement;
}
