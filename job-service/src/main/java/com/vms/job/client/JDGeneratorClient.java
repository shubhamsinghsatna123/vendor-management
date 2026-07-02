package com.vms.job.client;

import com.vms.job.dto.JobGenerationRequest;
import com.vms.job.dto.JobGenerationResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
@RequiredArgsConstructor
@Slf4j
public class JDGeneratorClient {

    private final RestTemplate restTemplate;

    @Value("${ai-service.base-url:http://localhost:8084}")
    private String aiServiceBaseUrl;

    @Retryable(
            retryFor = { RestClientException.class },
            maxAttemptsExpression = "${ai-service.retry.max-attempts:3}",
            backoff = @Backoff(delayExpression = "${ai-service.retry.backoff-period-ms:2000}")
    )
    public JobGenerationResponse generateJobDescription(JobGenerationRequest request) {
        String url = aiServiceBaseUrl + "/api/v1/job/generate";
        log.info("Sending request to FastAPI Job Generator at URL: {}", url);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<JobGenerationRequest> entity = new HttpEntity<>(request, headers);

        try {
            return restTemplate.postForObject(url, entity, JobGenerationResponse.class);
        } catch (RestClientException ex) {
            log.error("Error occurred while calling FastAPI Job Generator: {}", ex.getMessage());
            throw ex;
        }
    }

    @Recover
    public JobGenerationResponse recoverGenerateJobDescription(RestClientException ex, JobGenerationRequest request) {
        log.error("Failed to generate JD via FastAPI after max retries. Fallback active. Error: {}", ex.getMessage());
        
        // Return a mock/fallback structured response to ensure the application remains functional
        return JobGenerationResponse.builder()
                .summary("Position: " + request.getJobTitle() + ". (Fallback: AI service currently unavailable)")
                .responsibilities(List.of("Perform duties related to " + request.getJobTitle()))
                .requiredSkills(request.getPrimarySkills())
                .preferredSkills(request.getSecondarySkills() != null ? request.getSecondarySkills() : List.of())
                .qualification("Degree in related field")
                .experience(request.getExperience())
                .benefits(List.of("Competitive salary package"))
                .aboutClient("Confidential Client")
                .equalOpportunityStatement("We are an equal opportunity employer.")
                .build();
    }
}
