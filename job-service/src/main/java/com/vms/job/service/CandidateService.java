package com.vms.job.service;

import com.vms.job.entity.Candidate;
import org.springframework.data.domain.Page;

public interface CandidateService {
    Page<Candidate> getAllCandidates(int page, int size, String sortBy, String direction, String query);
    Candidate getCandidateById(Long id);
}
