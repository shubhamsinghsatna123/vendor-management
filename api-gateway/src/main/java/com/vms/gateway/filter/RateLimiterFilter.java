package com.vms.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import java.net.InetSocketAddress;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimiterFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(RateLimiterFilter.class);

    // Capacity: Max 100 requests burst
    private static final double CAPACITY = 100.0;
    // Refill rate: 10 tokens per second
    private static final double REFILL_RATE = 10.0; 

    private final Map<String, TokenBucket> ipBuckets = new ConcurrentHashMap<>();

    private static class TokenBucket {
        double tokens = CAPACITY;
        long lastRefilled = System.currentTimeMillis();

        synchronized boolean tryConsume() {
            long now = System.currentTimeMillis();
            double secondsElapsed = (now - lastRefilled) / 1000.0;
            lastRefilled = now;

            // Refill tokens
            tokens = Math.min(CAPACITY, tokens + (secondsElapsed * REFILL_RATE));

            if (tokens >= 1.0) {
                tokens -= 1.0;
                return true;
            }
            return false;
        }
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        InetSocketAddress remoteAddress = request.getRemoteAddress();
        String clientIp = remoteAddress != null ? remoteAddress.getAddress().getHostAddress() : "unknown";

        // Exclude actuator health checks or simple public endpoints if necessary, but apply globally by default
        if (request.getPath().value().startsWith("/actuator")) {
            return chain.filter(exchange);
        }

        TokenBucket bucket = ipBuckets.computeIfAbsent(clientIp, k -> new TokenBucket());

        if (bucket.tryConsume()) {
            return chain.filter(exchange);
        }

        log.warn("Rate limit exceeded for IP: {} on path: {}", clientIp, request.getPath().value());
        
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        String errorResponseJson = "{\"success\":false,\"message\":\"Too many requests. Please slow down.\",\"status\":429}";
        return response.writeWith(Mono.just(response.bufferFactory().wrap(errorResponseJson.getBytes())));
    }

    @Override
    public int getOrder() {
        // Run immediately after the logging filter
        return Ordered.HIGHEST_PRECEDENCE + 1;
    }
}
