package com.vms.vendor.service;

import com.vms.vendor.dto.VendorRequest;
import com.vms.vendor.dto.VendorResponse;
import com.vms.vendor.entity.Vendor;
import com.vms.vendor.entity.VendorStatus;
import com.vms.vendor.exception.DuplicateResourceException;
import com.vms.vendor.exception.ResourceNotFoundException;
import com.vms.vendor.mapper.VendorMapper;
import com.vms.vendor.repository.VendorRepository;
import com.vms.vendor.service.impl.VendorServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class VendorServiceImplTest {

    @Mock
    private VendorRepository vendorRepository;

    @Mock
    private VendorMapper vendorMapper;

    @InjectMocks
    private VendorServiceImpl vendorService;

    private VendorRequest vendorRequest;
    private Vendor vendor;
    private VendorResponse vendorResponse;

    @BeforeEach
    void setUp() {
        vendorRequest = VendorRequest.builder()
                .vendorName("Test Vendor")
                .companyName("Test Company")
                .email("vendor@test.com")
                .phone("1234567890")
                .build();

        vendor = Vendor.builder()
                .id(1L)
                .vendorCode("VEND-000001")
                .vendorName("Test Vendor")
                .companyName("Test Company")
                .email("vendor@test.com")
                .phone("1234567890")
                .status(VendorStatus.ACTIVE)
                .isActive(true)
                .build();

        vendorResponse = VendorResponse.builder()
                .id(1L)
                .vendorCode("VEND-000001")
                .vendorName("Test Vendor")
                .companyName("Test Company")
                .email("vendor@test.com")
                .phone("1234567890")
                .status(VendorStatus.ACTIVE)
                .isActive(true)
                .build();
    }

    @Test
    void createVendor_Success() {
        when(vendorRepository.existsByEmail(any())).thenReturn(false);
        when(vendorRepository.existsByPhone(any())).thenReturn(false);
        when(vendorMapper.toEntity(any())).thenReturn(vendor);
        when(vendorRepository.save(any())).thenReturn(vendor);
        when(vendorMapper.toResponse(any())).thenReturn(vendorResponse);

        VendorResponse response = vendorService.createVendor(vendorRequest, "admin");

        assertNotNull(response);
        assertEquals("VEND-000001", response.getVendorCode());
        verify(vendorRepository, times(1)).save(any());
    }

    @Test
    void createVendor_DuplicateEmail_ThrowsException() {
        when(vendorRepository.existsByEmail(any())).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> vendorService.createVendor(vendorRequest, "admin"));
        verify(vendorRepository, never()).save(any());
    }

    @Test
    void getVendorById_Success() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(vendor));
        when(vendorMapper.toResponse(vendor)).thenReturn(vendorResponse);

        VendorResponse response = vendorService.getVendorById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
    }

    @Test
    void getVendorById_NotFound_ThrowsException() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> vendorService.getVendorById(1L));
    }

    @Test
    void deactivateVendor_Success() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(vendor));
        when(vendorRepository.save(any())).thenReturn(vendor);
        when(vendorMapper.toResponse(any())).thenReturn(vendorResponse);

        vendorResponse.setActive(false);
        vendorResponse.setStatus(VendorStatus.INACTIVE);

        VendorResponse response = vendorService.deactivateVendor(1L);

        assertNotNull(response);
        assertFalse(response.isActive());
        assertEquals(VendorStatus.INACTIVE, response.getStatus());
    }
}
