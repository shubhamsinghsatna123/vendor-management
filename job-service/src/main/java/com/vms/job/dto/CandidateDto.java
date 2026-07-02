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
public class CandidateDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String experience;
    private String currentCompany;
    private String designation;
    private String summary;
    private List<String> primarySkills;
    private String education;
}
