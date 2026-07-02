-- Create Database if not exists (Optional, uncomment if needed)
-- CREATE DATABASE IF NOT EXISTS vms_db;
-- USE vms_db;

-- 1. Create Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Keep role values canonical for Spring Security and enum mapping.
UPDATE users
SET role = UPPER(TRIM(REPLACE(role, 'ROLE_', '')))
WHERE role IS NOT NULL;

UPDATE users
SET role = 'ADMIN'
WHERE role IS NULL OR TRIM(role) = '';

-- 2. Create Refresh Tokens table
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    expiry_date TIMESTAMP NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create Password Reset Tokens table
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    expiry_date TIMESTAMP NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional: Insert a default Admin user (Password is 'admin123' BCrypt-encoded)
-- BCrypt hash for 'admin123': $2a$10$8.K3oZtY3R9sJd3GgLp8ueG0pUqJ5d8E1n/h.1R2M1w.iT.2.W22
INSERT INTO users (username, email, password, role, is_enabled)
VALUES ('admin', 'admin@vms.com', '$2a$10$8.K3oZtY3R9sJd3GgLp8ueG0pUqJ5d8E1n/h.1R2M1w.iT.2.W22', 'ADMIN', TRUE)
ON DUPLICATE KEY UPDATE id=id;
