package com.vms.job.repository;

import com.vms.job.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findBySubmissionCode(String submissionCode);
    List<Submission> findByVendorId(String vendorId);
    List<Submission> findByJobId(Long jobId);
    Optional<Submission> findByJobIdAndCandidateId(Long jobId, Long candidateId);
    List<Submission> findByCandidateId(Long candidateId);
    
    long countByStatus(String status);
    long countByCreatedAtAfter(java.time.LocalDateTime dateTime);
    List<Submission> findTop10ByOrderByCreatedAtDesc();
    
    // Vendor scoped counts and listings
    List<Submission> findByVendorIdAndStatus(String vendorId, String status);
    long countByVendorId(String vendorId);
    long countByVendorIdAndStatus(String vendorId, String status);
    long countByVendorIdAndCreatedAtAfter(String vendorId, java.time.LocalDateTime dateTime);
    List<Submission> findTop10ByVendorIdOrderByCreatedAtDesc(String vendorId);
    List<Submission> findByJobIdAndVendorId(Long jobId, String vendorId);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId")
    List<Submission> findByJobAssignedRecruiterId(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM Submission s JOIN Job j ON j.id = s.jobId WHERE s.candidateId = :candidateId AND j.assignedRecruiterId = :recruiterId")
    List<Submission> findByCandidateIdAndJobAssignedRecruiterId(@org.springframework.data.repository.query.Param("candidateId") Long candidateId,
            @org.springframework.data.repository.query.Param("recruiterId") String recruiterId);

    @org.springframework.data.jpa.repository.Query("SELECT count(s) FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId")
    long countByJobAssignedRecruiterId(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId);

    @org.springframework.data.jpa.repository.Query("SELECT count(s) FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId AND s.status = :status")
    long countByJobAssignedRecruiterIdAndStatus(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId,
            @org.springframework.data.repository.query.Param("status") String status);

    @org.springframework.data.jpa.repository.Query("SELECT count(s) FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId AND s.createdAt > :dateTime")
    long countByJobAssignedRecruiterIdAndCreatedAtAfter(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId,
            @org.springframework.data.repository.query.Param("dateTime") java.time.LocalDateTime dateTime);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId ORDER BY s.createdAt DESC")
    List<Submission> findTop10ByJobAssignedRecruiterIdOrderByCreatedAtDesc(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT s.vendorId FROM Submission s")
    List<String> findDistinctVendorIds();

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT s.vendorId FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId")
    List<String> findDistinctVendorIdsByJobAssignedRecruiterId(@org.springframework.data.repository.query.Param("recruiterId") String recruiterId);
}
