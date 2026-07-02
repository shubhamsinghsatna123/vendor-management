import json
from unittest.mock import patch, MagicMock
import pytest
from app.services.resume_service import resume_service
from app.schemas.resume import ResumeParseResponse
from fastapi import HTTPException
from datetime import datetime

MOCK_AI_RESPONSE = """
{
  "name": "John Doe",
  "email": "johndoe@example.com",
  "phone": "+1-555-0199",
  "experience": "5 years",
  "current_company": "Tech Corp",
  "designation": "Software Engineer",
  "personal_details": {
    "linkedin": "https://linkedin.com/in/johndoe",
    "github": "https://github.com/johndoe",
    "address": "San Francisco, CA"
  },
  "professional_details": {
    "relevant_experience": "4 years",
    "notice_period": "30 days",
    "current_location": "San Francisco, CA",
    "preferred_location": "Remote"
  },
  "skills": {
    "primary_skills": ["Python", "FastAPI"],
    "secondary_skills": ["Docker", "Kubernetes"],
    "programming_languages": ["Python", "JavaScript"],
    "frameworks": ["FastAPI", "React"],
    "databases": ["PostgreSQL"],
    "cloud_technologies": ["AWS"],
    "tools": ["Git"],
    "soft_skills": ["Communication"]
  },
  "education": [
    {
      "degree": "B.S. Computer Science",
      "college": "State University",
      "university": "State University System",
      "passing_year": "2019"
    }
  ],
  "certifications": ["AWS Certified Solutions Architect"],
  "projects": [
    {
      "project_name": "E-Commerce Platform",
      "description": "Led backend API migration using FastAPI.",
      "technologies_used": ["Python", "FastAPI", "PostgreSQL"],
      "role": "Lead Developer",
      "duration": "1 year"
    }
  ],
  "summary": "Experienced software engineer specializing in Python and backend services."
}
"""

@patch("app.services.resume_service.FileParser.extract_text")
@patch("app.services.resume_service.groq_client.generate_chat_completion")
@patch("app.services.resume_service.redis_client.get")
@patch("app.services.resume_service.redis_client.set")
@patch("app.services.resume_service.mongodb_client")
@patch("app.services.duplicate_service.mongodb_client")
@patch("app.services.resume_service.open", create=True)
def test_parse_resume_success(mock_open, mock_dup_mongo, mock_resume_mongo, mock_redis_set, mock_redis_get, mock_openai, mock_extract):
    mock_extract.return_value = "Mock extracted resume text..."
    mock_redis_get.return_value = None  # Cache miss
    mock_openai.return_value = MOCK_AI_RESPONSE

    # Setup mock collections for both
    mock_col = MagicMock()
    mock_resume_mongo.get_collection.return_value = mock_col
    mock_dup_mongo.get_collection.return_value = mock_col
    
    mock_col.find_one.return_value = None  # No duplicates exist
    mock_col.insert_one.return_value = MagicMock(inserted_id="mock_id")

    result = resume_service.parse_resume(b"file_bytes", "test.pdf")

    assert result["name"] == "John Doe"
    assert result["email"] == "johndoe@example.com"
    assert result["experience"] == "5 years"
    assert len(result["projects"]) == 1
    assert result["projects"][0]["project_name"] == "E-Commerce Platform"
    
    mock_extract.assert_called_once()
    mock_openai.assert_called_once()
    mock_redis_set.assert_called_once()
    mock_resume_mongo.get_collection.assert_called_once_with("parsed_resumes")
    mock_open.assert_called_once()

@patch("app.services.resume_service.FileParser.extract_text")
@patch("app.services.resume_service.groq_client.generate_chat_completion")
@patch("app.services.resume_service.redis_client.get")
@patch("app.services.resume_service.redis_client.set")
@patch("app.services.resume_service.mongodb_client")
@patch("app.services.duplicate_service.mongodb_client")
@patch("app.services.resume_service.open", create=True)
def test_parse_resume_duplicate_conflict(mock_open, mock_dup_mongo, mock_resume_mongo, mock_redis_set, mock_redis_get, mock_openai, mock_extract):
    mock_extract.return_value = "Mock extracted resume text..."
    mock_redis_get.return_value = None  # Cache miss
    mock_openai.return_value = MOCK_AI_RESPONSE

    # Setup duplicate check record matching Email
    mock_col = MagicMock()
    mock_dup_mongo.get_collection.return_value = mock_col
    mock_col.find_one.return_value = {
        "vendor_name": "Original Vendor",
        "created_at": datetime(2026, 6, 20, 10, 0, 0),
        "parsed_data": {
            "name": "John Doe",
            "email": "johndoe@example.com",
            "phone": "+1-555-0199",
            "experience": "5 years"
        }
    }

    with pytest.raises(HTTPException) as exc_info:
        resume_service.parse_resume(b"file_bytes", "test.pdf")

    assert exc_info.value.status_code == 409
    assert "Candidate email 'johndoe@example.com' already exists" in exc_info.value.detail



