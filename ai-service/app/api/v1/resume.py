from fastapi import APIRouter, File, UploadFile
from app.controllers.resume_controller import ResumeController
from app.schemas.resume import ResumeParseResponse

from typing import Optional

router = APIRouter(prefix="/resume", tags=["resume"])

@router.post(
    "/parse",
    response_model=ResumeParseResponse
)
async def parse_resume(
    file: UploadFile = File(...),
    vendor_name: Optional[str] = None
):
    """
    Upload a resume (PDF or DOCX format) and extract structured details.
    """
    return await ResumeController.parse_resume_upload(file, vendor_name)
