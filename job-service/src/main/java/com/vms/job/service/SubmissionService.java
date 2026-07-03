package com.vms.job.service;

import com.vms.job.dto.SubmissionResponse;
import java.util.List;

public interface SubmissionService {
    SubmissionResponse createSubmission(byte[] fileBytes, String filename, String jobCode, String vendorId, String resumeCode);
    SubmissionResponse getSubmissionByCode(String submissionCode);
    List<SubmissionResponse> getSubmissionsByVendor(String vendorId);
    List<SubmissionResponse> getSubmissionsByJob(String jobCode);
    SubmissionResponse updateSubmissionStatus(String submissionCode, String status, String notes);
}
