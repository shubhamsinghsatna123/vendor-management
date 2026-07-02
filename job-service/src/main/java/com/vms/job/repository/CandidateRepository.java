package com.vms.job.repository;

import com.vms.job.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, Long> {
    Optional<Candidate> findByEmail(String email);
    Optional<Candidate> findByPhone(String phone);
    Optional<Candidate> findByNameIgnoreCaseAndExperience(String name, String experience);
    
    Page<Candidate> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email, Pageable pageable);
    
    @Query("SELECT c FROM Candidate c WHERE c.id IN (SELECT s.candidateId FROM Submission s WHERE s.vendorId = :vendorId)")
    Page<Candidate> findAllByVendorId(@Param("vendorId") String vendorId, Pageable pageable);

    @Query("SELECT c FROM Candidate c WHERE (lower(c.name) LIKE lower(concat('%', :query, '%')) OR lower(c.email) LIKE lower(concat('%', :query, '%'))) AND c.id IN (SELECT s.candidateId FROM Submission s WHERE s.vendorId = :vendorId)")
    Page<Candidate> searchByVendorId(@Param("query") String query, @Param("vendorId") String vendorId, Pageable pageable);

    @Query("SELECT c FROM Candidate c WHERE c.id IN (SELECT s.candidateId FROM Submission s WHERE s.vendorId = :vendorId) ORDER BY c.id DESC")
    java.util.List<Candidate> findTop10ByVendorId(@Param("vendorId") String vendorId);

    @Query("SELECT DISTINCT c FROM Candidate c WHERE c.id IN (SELECT s.candidateId FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId)")
    Page<Candidate> findAllByAssignedRecruiterId(@Param("recruiterId") String recruiterId, Pageable pageable);

    @Query("SELECT DISTINCT c FROM Candidate c WHERE (lower(c.name) LIKE lower(concat('%', :query, '%')) OR lower(c.email) LIKE lower(concat('%', :query, '%'))) AND c.id IN (SELECT s.candidateId FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId)")
    Page<Candidate> searchByAssignedRecruiterId(@Param("query") String query, @Param("recruiterId") String recruiterId, Pageable pageable);

    @Query("SELECT DISTINCT c FROM Candidate c WHERE c.id IN (SELECT s.candidateId FROM Submission s JOIN Job j ON j.id = s.jobId WHERE j.assignedRecruiterId = :recruiterId) ORDER BY c.id DESC")
    java.util.List<Candidate> findTop10ByAssignedRecruiterId(@Param("recruiterId") String recruiterId);

    @Query("SELECT count(s) > 0 FROM Submission s WHERE s.candidateId = :candidateId AND s.vendorId = :vendorId")
    boolean existsByCandidateIdAndVendorId(@Param("candidateId") Long candidateId, @Param("vendorId") String vendorId);

    @Query("SELECT count(s) > 0 FROM Submission s JOIN Job j ON j.id = s.jobId WHERE s.candidateId = :candidateId AND j.assignedRecruiterId = :recruiterId")
    boolean existsByCandidateIdAndAssignedRecruiterId(@Param("candidateId") Long candidateId, @Param("recruiterId") String recruiterId);

    java.util.List<Candidate> findTop10ByOrderByIdDesc();
}
