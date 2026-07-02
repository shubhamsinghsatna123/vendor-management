from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@patch("app.services.resume_service.FileParser.extract_text")
@patch("app.services.resume_service.groq_client.generate_chat_completion")
@patch("app.clients.database.mongodb_client")
@patch("app.services.resume_service.open", create=True)
def test_parse_resume_rate_limit_exception(mock_open, mock_mongo, mock_groq, mock_extract):
    mock_extract.return_value = "Resume text..."
    mock_groq.side_effect = RuntimeError("Groq API call failed: You exceeded your current quota...")

    files = {"file": ("test.pdf", b"pdf_bytes", "application/pdf")}
    response = client.post("/api/v1/resume/parse", files=files)

    assert response.status_code == 429
    assert response.json()["detail"] == "OpenAI API quota exceeded. Please check your OpenAI billing plan and quota details."


