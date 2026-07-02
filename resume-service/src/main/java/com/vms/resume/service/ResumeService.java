package com.vms.resume.service;

import com.vms.resume.dto.ResumeResponse;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface ResumeService {
    ResumeResponse uploadResume(MultipartFile file, String jobId, String vendorId, String uploadedBy);
    ResumeResponse getResumeByCode(String resumeCode);
    List<ResumeResponse> getResumesByVendor(String vendorId);
    List<ResumeResponse> getResumesByJob(String jobId);
    byte[] downloadResumeFile(String resumeCode);
    String getResumeFileName(String resumeCode);
}
