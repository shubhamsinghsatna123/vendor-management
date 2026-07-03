package com.vms.onboarding.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationServiceClient {

    private final WebClient.Builder webClientBuilder;

    @Value("${services.notification-service.url}")
    private String notificationServiceUrl;

    @Value("${services.auth-service.url}")
    private String authServiceUrl;

    public void sendInvitationEmail(String email, String token, String role, String firstName, String lastName, String message) {
        WebClient webClient = webClientBuilder
                .baseUrl(notificationServiceUrl)
                .build();

        InvitationEmailRequest request = InvitationEmailRequest.builder()
                .email(email)
                .token(token)
                .role(role)
                .firstName(firstName)
                .lastName(lastName)
                .message(message)
                .build();

        webClient.post()
                .uri("/api/notifications/invite")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(Void.class)
                .retryWhen(Retry.backoff(3, Duration.ofSeconds(2))
                        .filter(ex -> ex instanceof WebClientResponseException &&
                                ((WebClientResponseException) ex).getStatusCode().is5xxServerError()))
                .doOnError(error -> log.error("Failed to send invitation email", error))
                .subscribe();
    }

    public void createUserAccount(String username, String password, String email, String role, String organizationId, String firstName, String lastName) {
        WebClient webClient = webClientBuilder
                .baseUrl(authServiceUrl)
                .build();

        CreateUserAccountRequest request = CreateUserAccountRequest.builder()
                .username(username)
                .password(password)
                .email(email)
                .role(role)
                .organizationId(organizationId)
                .firstName(firstName)
                .lastName(lastName)
                .build();

        webClient.post()
                .uri("/api/auth/users/create-from-invite")
                .bodyValue(request)
                .retrieve()
                .onStatus(
                        HttpStatusCode::isError,
                        response -> response.bodyToMono(String.class)
                                .flatMap(body -> Mono.error(new RuntimeException("Failed to create user: " + body)))
                )
                .bodyToMono(Void.class)
                .retryWhen(Retry.backoff(3, Duration.ofSeconds(2))
                        .filter(ex -> ex instanceof WebClientResponseException &&
                                ((WebClientResponseException) ex).getStatusCode().is5xxServerError()))
                .block();
    }

    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    private static class InvitationEmailRequest {
        private String email;
        private String token;
        private String role;
        private String firstName;
        private String lastName;
        private String message;
    }

    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    private static class CreateUserAccountRequest {
        private String username;
        private String password;
        private String email;
        private String role;
        private String organizationId;
        private String firstName;
        private String lastName;
    }
}
