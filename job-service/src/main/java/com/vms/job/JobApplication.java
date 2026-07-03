package com.vms.job;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.retry.annotation.EnableRetry;

@SpringBootApplication
@EnableRetry
public class JobApplication {
    public static void main(String[] args) {
        SpringApplication.run(JobApplication.class, args);
    }

    @org.springframework.context.annotation.Bean
    public org.springframework.boot.CommandLineRunner seedClients(com.vms.job.repository.ClientRepository clientRepository) {
        return args -> {
            if (clientRepository.count() == 0) {
                clientRepository.save(com.vms.job.entity.Client.builder().name("Accenture").industry("IT Consulting").status("ACTIVE").contactEmail("contact@accenture.com").build());
                clientRepository.save(com.vms.job.entity.Client.builder().name("Google").industry("Technology").status("ACTIVE").contactEmail("hiring@google.com").build());
                clientRepository.save(com.vms.job.entity.Client.builder().name("Microsoft").industry("Software").status("ACTIVE").contactEmail("jobs@microsoft.com").build());
                clientRepository.save(com.vms.job.entity.Client.builder().name("Amazon").industry("Cloud/Retail").status("ACTIVE").contactEmail("recruiting@amazon.com").build());
                clientRepository.save(com.vms.job.entity.Client.builder().name("Meta").industry("Social Media").status("ACTIVE").contactEmail("careers@meta.com").build());
            }
        };
    }
}
