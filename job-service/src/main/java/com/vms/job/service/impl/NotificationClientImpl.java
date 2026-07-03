package com.vms.job.service.impl;

import com.vms.job.service.NotificationClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@Service
@Slf4j
public class NotificationClientImpl implements NotificationClient {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String NOTIFICATION_SERVICE_URL = "http://localhost:9000/api/notifications";

    @Override
    public void createNotification(String username, String title, String message) {
        log.info("Propagating notification event to notification-service for user: {}", username);
        try {
            Map<String, String> request = Map.of(
                    "username", username,
                    "title", title,
                    "message", message
            );
            restTemplate.postForObject(NOTIFICATION_SERVICE_URL, request, Void.class);
            log.debug("Notification successfully sent to notification-service.");
        } catch (Exception e) {
            log.error("Failed to propagate notification to notification-service: {}", e.getMessage());
        }
    }
}
