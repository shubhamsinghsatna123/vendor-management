package com.vms.job.service;

import com.vms.job.dto.JobRequest;
import com.vms.job.dto.JobResponse;
import java.util.List;

public interface JobService {
    JobResponse createAndGenerateJob(JobRequest request);
    JobResponse getJobByCode(String jobCode);
    List<JobResponse> getAllJobs();
    JobResponse publishJob(String jobCode);
    JobResponse updateJob(String jobCode, JobRequest request);
    void deleteJob(String jobCode);
    JobResponse closeJob(String jobCode);
}
