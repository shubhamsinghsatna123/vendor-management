package com.vms.job.client;

import com.vms.job.dto.ResumeParseResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import java.net.URI;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@RequiredArgsConstructor
@Slf4j
public class ResumeParserClient {

    private final RestTemplate restTemplate;

    @Value("${ai-service.base-url:http://localhost:8084}")
    private String aiServiceBaseUrl;

    @Retryable(
            retryFor = { RestClientException.class },
            maxAttemptsExpression = "${ai-service.retry.max-attempts:3}",
            backoff = @Backoff(delayExpression = "${ai-service.retry.backoff-period-ms:2000}")
    )
    public ResumeParseResponse parseResume(byte[] fileBytes, String filename, String vendorName) {
        // Build url with vendor_name query parameter
        URI targetUri = UriComponentsBuilder.fromHttpUrl(aiServiceBaseUrl)
                .path("/api/v1/resume/parse")
                .queryParam("vendor_name", vendorName)
                .build()
                .toUri();

        log.info("Sending multipart upload request to FastAPI Resume Parser: {}", targetUri);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        ByteArrayResource fileResource = new ByteArrayResource(fileBytes) {
            @Override
            public String getFilename() {
                return filename;
            }
        };
        body.add("file", fileResource);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            return restTemplate.postForObject(targetUri, requestEntity, ResumeParseResponse.class);
        } catch (RestClientException ex) {
            log.error("Failed to parse resume via FastAPI: {}", ex.getMessage());
            throw ex;
        }
    }
}
