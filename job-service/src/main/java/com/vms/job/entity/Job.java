package com.vms.job.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import java.util.List;

@Entity
@Table(name = "jobs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class Job extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_code", unique = true, nullable = false, length = 50)
    private String jobCode;

    @Column(name = "job_title", nullable = false, length = 255)
    private String jobTitle;

    @Column(name = "experience", nullable = false, length = 50)
    private String experience;

    @Column(name = "employment_type", nullable = false, length = 50)
    private String employmentType;

    @Column(name = "location", nullable = false, length = 150)
    private String location;

    @Column(name = "budget", length = 100)
    private String budget;

    @Column(name = "client_name", length = 150)
    private String clientName;

    @Column(name = "priority", length = 50)
    private String priority;

    @Convert(converter = StringListConverter.class)
    @Column(name = "primary_skills", columnDefinition = "TEXT")
    private List<String> primarySkills;

    @Convert(converter = StringListConverter.class)
    @Column(name = "secondary_skills", columnDefinition = "TEXT")
    private List<String> secondarySkills;

    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;

    @Convert(converter = StringListConverter.class)
    @Column(name = "responsibilities", columnDefinition = "TEXT")
    private List<String> responsibilities;

    @Convert(converter = StringListConverter.class)
    @Column(name = "required_skills", columnDefinition = "TEXT")
    private List<String> requiredSkills;

    @Convert(converter = StringListConverter.class)
    @Column(name = "preferred_skills", columnDefinition = "TEXT")
    private List<String> preferredSkills;

    @Column(name = "qualification", length = 255)
    private String qualification;

    @Convert(converter = StringListConverter.class)
    @Column(name = "benefits", columnDefinition = "TEXT")
    private List<String> benefits;

    @Column(name = "status", nullable = false, length = 50)
    private String status;

    @Column(name = "assigned_recruiter_id", length = 50)
    private String assignedRecruiterId;

    @Convert(converter = StringListConverter.class)
    @Column(name = "assigned_vendor_ids", columnDefinition = "TEXT")
    private List<String> assignedVendorIds;
}
