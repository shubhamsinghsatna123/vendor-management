package com.vms.vendor.repository;

import com.vms.vendor.entity.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long>, JpaSpecificationExecutor<Vendor> {
    Optional<Vendor> findByEmail(String email);
    Optional<Vendor> findByPhone(String phone);
    Optional<Vendor> findByVendorCode(String vendorCode);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByEmailAndIdNot(String email, Long id);
    boolean existsByPhoneAndIdNot(String phone, Long id);
    org.springframework.data.domain.Page<Vendor> findByCreatedBy(String createdBy, org.springframework.data.domain.Pageable pageable);
}
