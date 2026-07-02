package com.vms.job.service;

import com.vms.job.client.JDGeneratorClient;
import com.vms.job.dto.JobGenerationResponse;
import com.vms.job.dto.JobRequest;
import com.vms.job.dto.JobResponse;
import com.vms.job.entity.Job;
import com.vms.job.repository.JobRepository;
import com.vms.job.service.impl.JobServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class JobServiceImplTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private JDGeneratorClient jdGeneratorClient;

    @InjectMocks
    private JobServiceImpl jobService;

    @Test
    public void testCreateAndGenerateJob_Success() {
        JobRequest request = JobRequest.builder()
                .jobTitle("Java Developer")
                .experience("3 Years")
                .employmentType("Full-time")
                .location("Bangalore")
                .budget("15 LPA")
                .clientName("Accenture")
                .priority("HIGH")
                .primarySkills(List.of("Java", "Spring Boot"))
                .secondarySkills(List.of("MySQL"))
                .build();

        JobGenerationResponse mockGenResponse = JobGenerationResponse.builder()
                .summary("Design and develop Spring Boot applications.")
                .responsibilities(List.of("Write scalable APIs"))
                .requiredSkills(List.of("Java", "Spring Boot"))
                .preferredSkills(List.of("MySQL"))
                .qualification("Bachelor's degree")
                .benefits(List.of("Health insurance"))
                .aboutClient("IT Consulting Company")
                .equalOpportunityStatement("We are an EEO employer.")
                .build();

        Job savedJob = Job.builder()
                .id(1L)
                .jobCode("JOB-555555")
                .jobTitle("Java Developer")
                .experience("3 Years")
                .employmentType("Full-time")
                .location("Bangalore")
                .budget("15 LPA")
                .clientName("Accenture")
                .priority("HIGH")
                .primarySkills(List.of("Java", "Spring Boot"))
                .secondarySkills(List.of("MySQL"))
                .summary("Design and develop Spring Boot applications.")
                .responsibilities(List.of("Write scalable APIs"))
                .requiredSkills(List.of("Java", "Spring Boot"))
                .preferredSkills(List.of("MySQL"))
                .qualification("Bachelor's degree")
                .benefits(List.of("Health insurance"))
                .status("DRAFT")
                .createdAt(LocalDateTime.now())
                .build();

        when(jdGeneratorClient.generateJobDescription(any())).thenReturn(mockGenResponse);
        when(jobRepository.save(any(Job.class))).thenReturn(savedJob);

        JobResponse response = jobService.createAndGenerateJob(request);

        assertNotNull(response);
        assertEquals("JOB-555555", response.getJobCode());
        assertEquals("DRAFT", response.getStatus());
        assertEquals("Design and develop Spring Boot applications.", response.getSummary());

        verify(jdGeneratorClient, times(1)).generateJobDescription(any());
        verify(jobRepository, times(1)).save(any(Job.class));
    }
}
