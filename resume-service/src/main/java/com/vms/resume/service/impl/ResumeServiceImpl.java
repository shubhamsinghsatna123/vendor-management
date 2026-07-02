package com.vms.resume.service.impl;

import com.vms.resume.dto.ResumeResponse;
import com.vms.resume.entity.Resume;
import com.vms.resume.exception.FileStorageException;
import com.vms.resume.exception.ResourceNotFoundException;
import com.vms.resume.repository.ResumeRepository;
import com.vms.resume.service.ResumeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeServiceImpl implements ResumeService {

    private final ResumeRepository resumeRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${file.upload-dir:uploads/resumes}")
    private String uploadDir;

    @Override
    public ResumeResponse uploadResume(MultipartFile file, String jobId, String vendorId, String uploadedBy) {
        // 1. File Validation
        if (file.isEmpty()) {
            throw new FileStorageException("Cannot upload empty file.");
        }

        String originalFilename = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        if (originalFilename.contains("..")) {
            throw new FileStorageException("Filename contains invalid path sequence: " + originalFilename);
        }

        String fileExtension = getFileExtension(originalFilename).toLowerCase();
        if (!List.of("pdf", "doc", "docx").contains(fileExtension)) {
            throw new FileStorageException("Unsupported file type. Only PDF, DOC, and DOCX files are allowed.");
        }

        // 2. Local Folder Setup
        try {
            Path targetLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(targetLocation);

            // Generate unique filename on disk to prevent collision
            String savedFilename = UUID.randomUUID().toString() + "_" + originalFilename;
            Path filePath = targetLocation.resolve(savedFilename);

            // Write bytes to target location
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            log.info("Saved resume file to: {}", filePath);

            // 3. Save database metadata record
            String resumeCode = generateUniqueResumeCode();
            Resume resume = Resume.builder()
                    .resumeCode(resumeCode)
                    .fileName(originalFilename)
                    .fileType(fileExtension.toUpperCase())
                    .filePath(filePath.toString())
                    .fileSize(file.getSize())
                    .vendorId(vendorId)
                    .jobId(jobId)
                    .uploadDate(LocalDateTime.now())
                    .uploadedBy(uploadedBy)
                    .build();

            Resume savedResume = resumeRepository.save(resume);
            return mapToResponse(savedResume);

        } catch (IOException ex) {
            throw new FileStorageException("Could not store file " + originalFilename + ". Please try again! Error: " + ex.getMessage());
        }
    }

    @Override
    public ResumeResponse getResumeByCode(String resumeCode) {
        Resume resume = resumeRepository.findByResumeCode(resumeCode)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with code: " + resumeCode));
        return mapToResponse(resume);
    }

    @Override
    public List<ResumeResponse> getResumesByVendor(String vendorId) {
        return resumeRepository.findByVendorId(vendorId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ResumeResponse> getResumesByJob(String jobId) {
        return resumeRepository.findByJobId(jobId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public byte[] downloadResumeFile(String resumeCode) {
        Resume resume = resumeRepository.findByResumeCode(resumeCode)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with code: " + resumeCode));

        try {
            Path path = Paths.get(resume.getFilePath());
            return Files.readAllBytes(path);
        } catch (IOException ex) {
            throw new FileStorageException("Could not read resume file for code: " + resumeCode + ". Error: " + ex.getMessage());
        }
    }

    @Override
    public String getResumeFileName(String resumeCode) {
        Resume resume = resumeRepository.findByResumeCode(resumeCode)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with code: " + resumeCode));
        return resume.getFileName();
    }

    private String getFileExtension(String filename) {
        int lastIndex = filename.lastIndexOf('.');
        if (lastIndex == -1) {
            return "";
        }
        return filename.substring(lastIndex + 1);
    }

    private String generateUniqueResumeCode() {
        String code;
        boolean exists;
        do {
            int randomNum = 100000 + secureRandom.nextInt(900000);
            code = "RES-" + randomNum;
            exists = resumeRepository.findByResumeCode(code).isPresent();
        } while (exists);
        return code;
    }

    private ResumeResponse mapToResponse(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .resumeCode(resume.getResumeCode())
                .fileName(resume.getFileName())
                .fileType(resume.getFileType())
                .fileSize(resume.getFileSize())
                .vendorId(resume.getVendorId())
                .jobId(resume.getJobId())
                .uploadDate(resume.getUploadDate())
                .uploadedBy(resume.getUploadedBy())
                .build();
    }
}
