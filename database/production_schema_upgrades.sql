-- VMS Enterprise Production Database Schema Upgrades

-- 1. Create Roles and Permissions Schema
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Create Status Master Table
CREATE TABLE IF NOT EXISTS status_masters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,
    code VARCHAR(50) NOT NULL,
    label VARCHAR(100) NOT NULL,
    UNIQUE KEY uq_entity_status (entity_type, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Seed Seed Data
INSERT INTO roles (name, description) VALUES
('SUPER_ADMIN', 'Overall System Super Administrator'),
('ADMIN', 'Enterprise Client Portal Administrator'),
('CLIENT', 'Recruiting Client User'),
('RECRUITER', 'Staffing Specialist / Recruiter'),
('VENDOR', 'Partner Vendor Agent')
ON DUPLICATE KEY UPDATE description=VALUES(description);

INSERT INTO permissions (name, description) VALUES
('OP_CREATE_JOB', 'Ability to create new Job Requisitions'),
('OP_EDIT_JOB', 'Ability to modify Job Requisition configurations'),
('OP_DELETE_JOB', 'Ability to delete Job listings'),
('OP_UPLOAD_RESUME', 'Ability to upload resumes'),
('OP_VIEW_VENDORS', 'Ability to list vendor directories'),
('OP_MANAGE_SUBMISSIONS', 'Ability to advance hiring stages')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- Map all operations to SUPER_ADMIN & ADMIN
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name IN ('SUPER_ADMIN', 'ADMIN');

-- Map upload and submissions to VENDOR
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN ('OP_UPLOAD_RESUME', 'OP_MANAGE_SUBMISSIONS') WHERE r.name = 'VENDOR';

-- Map view and submissions to RECRUITER
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN ('OP_VIEW_VENDORS', 'OP_MANAGE_SUBMISSIONS') WHERE r.name = 'RECRUITER';

-- Seed Status Masters
INSERT INTO status_masters (entity_type, code, label) VALUES
('JOB', 'DRAFT', 'Draft Requisition'),
('JOB', 'OPEN', 'Open Position'),
('JOB', 'CLOSED', 'Closed Position'),
('SUBMISSION', 'SUBMITTED', 'Submitted Profile'),
('SUBMISSION', 'DUPLICATE', 'Duplicate Profile'),
('SUBMISSION', 'SHORTLISTED', 'Shortlisted'),
('SUBMISSION', 'INTERVIEW', 'Interview Stage'),
('SUBMISSION', 'SELECTED', 'Selected'),
('SUBMISSION', 'REJECTED', 'Rejected'),
('SUBMISSION', 'JOINED', 'Joined Office')
ON DUPLICATE KEY UPDATE label=VALUES(label);

-- 4. Job Requisition Vendor Assignment Columns
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS assigned_vendor_ids TEXT DEFAULT NULL;

-- 5. User Profile Extension Columns (Initial Setup + Recruiter Management)
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name VARCHAR(150) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_domain VARCHAR(150) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS time_zone VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS currency VARCHAR(50) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(50) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS designation VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS manager VARCHAR(100) DEFAULT NULL;

