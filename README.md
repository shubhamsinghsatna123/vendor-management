# Vendor Management System (VMS)

A modern, comprehensive Vendor Management System and recruitment Applicant Tracking System (ATS) built with a Spring Boot (Java) microservices backend, FastAPI (Python) AI service, and a React + Vite + Material UI frontend.

## Key Features

1. **Authentication & Authorization**: Role-Based Access Control (RBAC) with support for `ADMIN`, `RECRUITER`, `CLIENT`, and `VENDOR` roles using Spring Security & JWT.
2. **Requisitions / Job Openings**: Open jobs directory with tracking and status changes.
3. **AI Recruiting Suite**:
   * **Resume Parser**: Parses resumes (`.pdf`, `.docx`) into a structured schema via LLM API integration.
   * **JD Generator**: Generates clean job descriptions from key inputs.
   * **Skill Extractor**: Extracts relevant skills from resumes.
4. **Duplicate Candidate Detection**: Multi-layered checks (Email, Phone, Name + Experience) to prevent duplicate submissions.
5. **Hiring Workflow**: Drag-and-drop submission Kanban board.
6. **Reporting & Dashboard**: Visual statistics and placement tracking.

## System Architecture

* **`backend` (auth-service)**: User accounts, login, and registration.
* **`job-service`**: Job requisitions, candidates, submissions, and workflow status.
* **`resume-service`**: Handles resume uploads and metadata linking.
* **`vendor-service`**: Details and compliance info for vendor partners.
* **`ai-service`**: FastAPI Python app for text extraction, LLM parsing, and caching.
* **`frontend`**: React + Material UI dashboard interface.
* **`database`**: Schema files for MySQL configuration.
