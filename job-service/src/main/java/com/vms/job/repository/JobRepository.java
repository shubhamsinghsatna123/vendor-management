package com.vms.job.repository;

import com.vms.job.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    Optional<Job> findByJobCode(String jobCode);
    Optional<Job> findByJobCodeAndAssignedRecruiterId(String jobCode, String assignedRecruiterId);
    List<Job> findAllByStatus(String status);
    List<Job> findByAssignedRecruiterId(String assignedRecruiterId);
    List<Job> findByAssignedRecruiterIdAndStatus(String assignedRecruiterId, String status);
    long countByStatus(String status);
    long countByAssignedRecruiterId(String assignedRecruiterId);
    long countByAssignedRecruiterIdAndStatus(String assignedRecruiterId, String status);
    List<Job> findTop10ByOrderByIdDesc();
    List<Job> findTop10ByAssignedRecruiterIdOrderByIdDesc(String assignedRecruiterId);
}
