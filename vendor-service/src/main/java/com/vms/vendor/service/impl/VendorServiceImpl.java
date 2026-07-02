package com.vms.vendor.service.impl;

import com.vms.vendor.dto.VendorRequest;
import com.vms.vendor.dto.VendorResponse;
import com.vms.vendor.entity.Vendor;
import com.vms.vendor.entity.VendorStatus;
import com.vms.vendor.exception.DuplicateResourceException;
import com.vms.vendor.exception.ResourceNotFoundException;
import com.vms.vendor.mapper.VendorMapper;
import com.vms.vendor.repository.VendorRepository;
import com.vms.vendor.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VendorServiceImpl implements VendorService {

    private final VendorRepository vendorRepository;
    private final VendorMapper vendorMapper;

    @Override
    @Transactional
    public VendorResponse createVendor(VendorRequest request, String createdBy) {
        if (vendorRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Vendor with email " + request.getEmail() + " already exists");
        }
        if (vendorRepository.existsByPhone(request.getPhone())) {
            throw new DuplicateResourceException("Vendor with phone " + request.getPhone() + " already exists");
        }

        Vendor vendor = vendorMapper.toEntity(request);
        vendor.setVendorCode(generateUniqueVendorCode());
        vendor.setCreatedBy(createdBy);
        vendor.setStatus(VendorStatus.ACTIVE);
        vendor.setActive(true);

        Vendor savedVendor = vendorRepository.save(vendor);
        return vendorMapper.toResponse(savedVendor);
    }

    @Override
    @Transactional
    public VendorResponse updateVendor(Long id, VendorRequest request) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + id));

        if (vendorRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new DuplicateResourceException("Another vendor with email " + request.getEmail() + " already exists");
        }
        if (vendorRepository.existsByPhoneAndIdNot(request.getPhone(), id)) {
            throw new DuplicateResourceException("Another vendor with phone " + request.getPhone() + " already exists");
        }

        vendorMapper.updateEntity(vendor, request);
        Vendor updatedVendor = vendorRepository.save(vendor);
        return vendorMapper.toResponse(updatedVendor);
    }

    @Override
    @Transactional(readOnly = true)
    public VendorResponse getVendorById(Long id) {
        return vendorRepository.findById(id)
                .map(vendorMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public VendorResponse getVendorByCode(String code) {
        return vendorRepository.findByVendorCode(code)
                .map(vendorMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with code: " + code));
    }

    @Override
    @Transactional(readOnly = true)
    public VendorResponse getVendorByEmail(String email) {
        return vendorRepository.findByEmail(email)
                .map(vendorMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found with email: " + email));
    }

    @Override
    @Transactional
    public void deleteVendor(Long id) {
        if (!vendorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Vendor not found with id: " + id);
        }
        vendorRepository.deleteById(id);
    }

    @Override
    @Transactional
    public VendorResponse activateVendor(Long id) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + id));
        vendor.setActive(true);
        vendor.setStatus(VendorStatus.ACTIVE);
        return vendorMapper.toResponse(vendorRepository.save(vendor));
    }

    @Override
    @Transactional
    public VendorResponse deactivateVendor(Long id) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + id));
        vendor.setActive(false);
        vendor.setStatus(VendorStatus.INACTIVE);
        return vendorMapper.toResponse(vendorRepository.save(vendor));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<VendorResponse> getAllVendors(int page, int size, String sortBy, String direction) {
        Sort sort = Sort.by(Sort.Direction.fromString(direction), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        return vendorRepository.findAll(pageable).map(vendorMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<VendorResponse> searchVendors(String query, int page, int size, String sortBy, String direction) {
        Sort sort = Sort.by(Sort.Direction.fromString(direction), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Vendor> spec = (root, criteriaQuery, criteriaBuilder) -> {
            if (query == null || query.trim().isEmpty()) {
                return criteriaBuilder.conjunction();
            }
            String searchPattern = "%" + query.toLowerCase() + "%";
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("vendorName")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("companyName")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("vendorCode")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("email")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("phone")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("city")), searchPattern)
            );
        };

        return vendorRepository.findAll(spec, pageable).map(vendorMapper::toResponse);
    }

    private String generateUniqueVendorCode() {
        String code;
        boolean exists;
        do {
            code = "VEND-" + String.format("%06d", (int)(Math.random() * 1000000));
            exists = vendorRepository.findByVendorCode(code).isPresent();
        } while (exists);
        return code;
    }
}
