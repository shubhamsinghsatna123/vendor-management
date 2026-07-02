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
public class ResumeParseResponse {
    private String name;
    private String email;
    private String phone;
    private String experience;
    private String current_company;
    private String designation;
    private String summary;
    private SkillsDto skills;
    private List<EducationDto> education;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SkillsDto {
        private List<String> primary_skills;
        private List<String> secondary_skills;
        private List<String> programming_languages;
        private List<String> frameworks;
        private List<String> databases;
        private List<String> cloud_technologies;
        private List<String> tools;
        private List<String> soft_skills;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EducationDto {
        private String degree;
        private String college;
        private String university;
        private String passing_year;
    }
}
