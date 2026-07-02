import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from datetime import datetime
from app.main import app

client = TestClient(app)

@patch("app.services.duplicate_service.mongodb_client")
def test_duplicate_check_no_match(mock_mongo):
    # Mock MongoDB return None (no duplicate exists)
    mock_col = MagicMock()
    mock_mongo.get_collection.return_value = mock_col
    mock_col.find_one.return_value = None

    payload = {
        "name": "Jane Doe",
        "email": "janedoe@example.com",
        "phone": "+1-555-9999",
        "skills": ["Python", "FastAPI"],
        "experience": "3 Years",
        "vendorName": "Vendor A"
    }

    response = client.post("/api/v1/duplicate/check", json=payload)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["duplicate"] is False
    assert "No duplicates detected" in json_data["duplicateReason"]
    assert mock_col.find_one.call_count == 3  # Tried email, phone, name+exp checks

@patch("app.services.duplicate_service.mongodb_client")
def test_duplicate_check_email_match(mock_mongo):
    # Mock MongoDB finding record on email check
    mock_col = MagicMock()
    mock_mongo.get_collection.return_value = mock_col
    
    mock_record = {
        "vendor_name": "Original Vendor",
        "created_at": datetime(2026, 6, 20, 10, 0, 0),
        "parsed_data": {
            "name": "Jane Doe",
            "email": "janedoe@example.com",
            "phone": "+1-555-9999",
            "experience": "3 Years"
        }
    }
    mock_col.find_one.return_value = mock_record

    payload = {
        "name": "Jane Doe",
        "email": "janedoe@example.com",
        "phone": "+1-555-9999",
        "skills": ["Python", "FastAPI"],
        "experience": "3 Years",
        "vendorName": "Vendor B"
    }

    response = client.post("/api/v1/duplicate/check", json=payload)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["duplicate"] is True
    assert "Candidate email 'janedoe@example.com' already exists" in json_data["duplicateReason"]
    assert json_data["vendorName"] == "Original Vendor"
    assert json_data["uploadDate"] == "2026-06-20T10:00:00"
    mock_col.find_one.assert_called_once()  # Fails fast on email match
