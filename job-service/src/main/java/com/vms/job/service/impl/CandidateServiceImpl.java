package com.vms.job.service.impl;

import com.vms.job.entity.Candidate;
import com.vms.job.exception.ResourceNotFoundException;
import com.vms.job.repository.CandidateRepository;
import com.vms.job.service.CandidateService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.vms.job.util.SecurityUtils;

@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateRepository candidateRepository;

    @Override
    public Page<Candidate> getAllCandidates(int page, int size, String sortBy, String direction, String query) {
        Sort sort = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ? 
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        
        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();

        if ("VENDOR".equalsIgnoreCase(role)) {
            if (query != null && !query.trim().isEmpty()) {
                return candidateRepository.searchByVendorId(query, username, pageable);
            }
            return candidateRepository.findAllByVendorId(username, pageable);
        }

        if ("RECRUITER".equalsIgnoreCase(role)) {
            String recruiterId = SecurityUtils.getLoggedInUserId();
            if (query != null && !query.trim().isEmpty()) {
                return candidateRepository.searchByAssignedRecruiterId(query, recruiterId, pageable);
            }
            return candidateRepository.findAllByAssignedRecruiterId(recruiterId, pageable);
        }

        if (query != null && !query.trim().isEmpty()) {
            return candidateRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                    query, query, pageable);
        }
        
        return candidateRepository.findAll(pageable);
    }

    @Override
    public Candidate getCandidateById(Long id) {
        String role = SecurityUtils.getLoggedInRole();
        String username = SecurityUtils.getLoggedInUsername();

        if ("VENDOR".equalsIgnoreCase(role)) {
            boolean isOwner = candidateRepository.existsByCandidateIdAndVendorId(id, username);
            if (!isOwner) {
                throw new ResourceNotFoundException("Candidate profile not found with ID: " + id);
            }
        }

        if ("RECRUITER".equalsIgnoreCase(role)) {
            boolean isOwner = candidateRepository.existsByCandidateIdAndAssignedRecruiterId(id, SecurityUtils.getLoggedInUserId());
            if (!isOwner) {
                throw new org.springframework.security.access.AccessDeniedException("Access denied: candidate is not attached to this recruiter's jobs.");
            }
        }

        return candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found with ID: " + id));
    }
}
