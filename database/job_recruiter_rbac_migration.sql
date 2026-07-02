ALTER TABLE jobs
    ADD COLUMN assigned_recruiter_id VARCHAR(50) NULL;

CREATE INDEX idx_jobs_assigned_recruiter_id
    ON jobs (assigned_recruiter_id);
