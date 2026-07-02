package com.vms.resume.service;

import com.vms.resume.dto.ResumeResponse;
import com.vms.resume.entity.Resume;
import com.vms.resume.exception.FileStorageException;
import com.vms.resume.exception.ResourceNotFoundException;
import com.vms.resume.repository.ResumeRepository;
import com.vms.resume.service.impl.ResumeServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ResumeServiceImplTest {

    @Mock
    private ResumeRepository resumeRepository;

    @InjectMocks
    private ResumeServiceImpl resumeService;

    @BeforeEach
    public void setup() {
        // Set temp directory for unit testing local file saves
        String tempDir = System.getProperty("java.io.tmpdir") + "/vms-test-uploads";
        ReflectionTestUtils.setField(resumeService, "uploadDir", tempDir);
    }

    @Test
    public void testUploadResume_Success() throws IOException {
        MockMultipartFile mockFile = new MockMultipartFile(
                "file",
                "test_resume.pdf",
                "application/pdf",
                "Hello, PDF Content".getBytes()
        );

        Resume savedResume = Resume.builder()
                .id(1L)
                .resumeCode("RES-123456")
                .fileName("test_resume.pdf")
                .fileType("PDF")
                .filePath("uploads/resumes/dummy_test_resume.pdf")
                .fileSize(mockFile.getSize())
                .vendorId("vendor123")
                .jobId("job456")
                .uploadDate(LocalDateTime.now())
                .uploadedBy("vendor123")
                .build();

        when(resumeRepository.findByResumeCode(any())).thenReturn(Optional.empty());
        when(resumeRepository.save(any(Resume.class))).thenReturn(savedResume);

        ResumeResponse result = resumeService.uploadResume(mockFile, "job456", "vendor123", "vendor123");

        assertNotNull(result);
        assertEquals("RES-123456", result.getResumeCode());
        assertEquals("test_resume.pdf", result.getFileName());
        assertEquals("PDF", result.getFileType());
        
        verify(resumeRepository, times(1)).save(any(Resume.class));
    }

    @Test
    public void testUploadResume_UnsupportedExtension_ThrowsException() {
        MockMultipartFile mockFile = new MockMultipartFile(
                "file",
                "invalid_file.txt",
                "text/plain",
                "Dummy content".getBytes()
        );

        assertThrows(FileStorageException.class, () -> 
                resumeService.uploadResume(mockFile, "job456", "vendor123", "vendor123")
        );

        verify(resumeRepository, never()).save(any(Resume.class));
    }

    @Test
    public void testGetResumeByCode_Success() {
        Resume resume = Resume.builder()
                .id(1L)
                .resumeCode("RES-999999")
                .fileName("jane_profile.docx")
                .fileType("DOCX")
                .filePath("uploads/resumes/dummy.docx")
                .fileSize(100L)
                .vendorId("vendor12")
                .jobId("job33")
                .uploadDate(LocalDateTime.now())
                .uploadedBy("admin")
                .build();

        when(resumeRepository.findByResumeCode("RES-999999")).thenReturn(Optional.of(resume));

        ResumeResponse result = resumeService.getResumeByCode("RES-999999");

        assertNotNull(result);
        assertEquals("jane_profile.docx", result.getFileName());
        assertEquals("DOCX", result.getFileType());
    }

    @Test
    public void testGetResumeByCode_NotFound_ThrowsException() {
        when(resumeRepository.findByResumeCode("RES-NOTFOUND")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                resumeService.getResumeByCode("RES-NOTFOUND")
        );
    }
}
