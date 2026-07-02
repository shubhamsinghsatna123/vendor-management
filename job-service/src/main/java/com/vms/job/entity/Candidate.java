package com.vms.job.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "candidates")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Candidate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "phone", nullable = false, length = 50)
    private String phone;

    @Column(name = "experience", length = 100)
    private String experience;

    @Column(name = "current_company", length = 150)
    private String currentCompany;

    @Column(name = "designation", length = 150)
    private String designation;

    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;

    @Convert(converter = StringListConverter.class)
    @Column(name = "primary_skills", columnDefinition = "TEXT")
    private List<String> primarySkills;

    @Column(name = "education", columnDefinition = "TEXT")
    private String education;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}
