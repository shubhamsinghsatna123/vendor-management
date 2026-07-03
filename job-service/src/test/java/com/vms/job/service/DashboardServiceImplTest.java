package com.vms.job.service;

import com.vms.job.dto.DashboardStatsDto;
import com.vms.job.entity.Candidate;
import com.vms.job.entity.Job;
import com.vms.job.entity.Submission;
import com.vms.job.repository.CandidateRepository;
import com.vms.job.repository.ClientRepository;
import com.vms.job.repository.JobRepository;
import com.vms.job.repository.SubmissionRepository;
import com.vms.job.service.impl.DashboardServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DashboardServiceImplTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private CandidateRepository candidateRepository;

    @Mock
    private SubmissionRepository submissionRepository;

    @Mock
    private ClientRepository clientRepository;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private DashboardServiceImpl dashboardService;

    @BeforeEach
    public void setupSecurityContext() {
        SecurityContext securityContext = mock(SecurityContext.class);
        Authentication authentication = mock(Authentication.class);
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_ADMIN");
        
        lenient().doReturn(Collections.singletonList(authority)).when(authentication).getAuthorities();
        lenient().doReturn("adminuser").when(authentication).getName();
        
        org.springframework.security.core.userdetails.UserDetails userDetails = 
            mock(org.springframework.security.core.userdetails.UserDetails.class);
        lenient().doReturn(userDetails).when(authentication).getPrincipal();
        lenient().doReturn("adminuser").when(userDetails).getUsername();
        
        lenient().doReturn(authentication).when(securityContext).getAuthentication();
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    public void testGetDashboardStats_GlobalSuccess() {
        // Arrange
        when(jobRepository.count()).thenReturn(10L);
        when(jobRepository.countByStatus("PUBLISHED")).thenReturn(7L);
        when(jobRepository.countByStatus("CLOSED")).thenReturn(2L);
        when(candidateRepository.count()).thenReturn(25L);
        when(submissionRepository.countByStatus("DUPLICATE")).thenReturn(3L);
        when(clientRepository.count()).thenReturn(5L);

        List<Job> mockJobs = new ArrayList<>();
        mockJobs.add(Job.builder().id(1L).jobCode("JOB-1").jobTitle("Developer").clientName("Google").status("PUBLISHED").build());
        when(jobRepository.findTop10ByOrderByIdDesc()).thenReturn(mockJobs);

        List<Candidate> mockCandidates = new ArrayList<>();
        mockCandidates.add(Candidate.builder().id(1L).name("John Doe").email("john@gmail.com").build());
        when(candidateRepository.findTop10ByOrderByIdDesc()).thenReturn(mockCandidates);

        List<Submission> mockSubmissions = new ArrayList<>();
        mockSubmissions.add(Submission.builder().id(1L).submissionCode("SUB-1").vendorId("VEND-1").status("JOINED").jobId(1L).build());
        when(submissionRepository.findTop10ByOrderByCreatedAtDesc()).thenReturn(mockSubmissions);
        when(submissionRepository.findByStatus("JOINED")).thenReturn(mockSubmissions);
        when(jobRepository.findById(1L)).thenReturn(java.util.Optional.of(Job.builder().budget("120000").build()));

        // Act
        DashboardStatsDto stats = dashboardService.getDashboardStats();

        // Assert
        assertNotNull(stats);
        assertEquals(10L, stats.getTotalJobs());
        assertEquals(7L, stats.getActiveJobs());
        assertEquals(2L, stats.getClosedJobs());
        assertEquals(25L, stats.getTotalCandidates());
        assertEquals(5L, stats.getTotalClients());
        assertEquals("$120,000", stats.getArrRevenue());
    }
}
