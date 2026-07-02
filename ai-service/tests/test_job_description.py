import json
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

MOCK_JD_RESPONSE = """
{
  "summary": "We are seeking a talented Java Developer to join our team in Bangalore.",
  "responsibilities": [
    "Design and develop high-volume, low-latency applications for critical systems.",
    "Write well-designed, testable, efficient code."
  ],
  "requiredSkills": [
    "Java",
    "Spring Boot"
  ],
  "preferredSkills": [
    "Microservices",
    "AWS"
  ],
  "qualification": "B.E/B.Tech in Computer Science or equivalent",
  "experience": "2 Years",
  "benefits": [
    "Health Insurance",
    "Flexible Hours"
  ],
  "aboutClient": "Leading IT services provider.",
  "equalOpportunityStatement": "We are an equal opportunity employer."
}
"""

@patch("app.services.job_description_service.groq_client.generate_chat_completion")
@patch("app.services.job_description_service.mongodb_client")
def test_generate_job_description_success(mock_mongo, mock_llm_call):
    # Mock LLM API response
    mock_llm_call.return_value = MOCK_JD_RESPONSE

    # Mock MongoDB Save
    mock_col = MagicMock()
    mock_mongo.get_collection.return_value = mock_col
    mock_col.insert_one.return_value = MagicMock(inserted_id="65f1a92e1f2b3a4b5c6d7e8f")

    payload = {
        "jobTitle": "java developer",
        "experience": "2 Years",
        "employmentType": "Full-time",
        "location": "bangalore",
        "primarySkills": ["java", "spring boot"]
    }

    response = client.post("/api/v1/job/generate", json=payload)
    
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["id"] == "65f1a92e1f2b3a4b5c6d7e8f"
    assert json_data["summary"] == "We are seeking a talented Java Developer to join our team in Bangalore."
    assert "Java" in json_data["requiredSkills"]
    
    mock_llm_call.assert_called_once()
    mock_mongo.get_collection.assert_called_once_with("job_descriptions")
    mock_col.insert_one.assert_called_once()

