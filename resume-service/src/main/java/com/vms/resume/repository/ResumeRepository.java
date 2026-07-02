package com.vms.resume.repository;

import com.vms.resume.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    Optional<Resume> findByResumeCode(String resumeCode);
    List<Resume> findByVendorId(String vendorId);
    List<Resume> findByJobId(String jobId);
    List<Resume> findByVendorIdAndJobId(String vendorId, String jobId);
}
