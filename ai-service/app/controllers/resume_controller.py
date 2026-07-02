import logging
from fastapi import UploadFile, HTTPException, status
from app.services.resume_service import resume_service

from typing import Optional

logger = logging.getLogger("vms-ai-service.resume-controller")
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB

class ResumeController:
    @staticmethod
    async def parse_resume_upload(file: UploadFile, vendor_name: Optional[str] = None) -> dict:
        filename = file.filename or ""
        lower_name = filename.lower()
        if not (lower_name.endswith(".pdf") or lower_name.endswith(".docx")):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid file format. Only PDF and DOCX files are allowed."
            )

        try:
            file_bytes = await file.read()
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not read uploaded file contents."
            )

        if len(file_bytes) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty."
            )

        if len(file_bytes) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Uploaded file exceeds maximum limit of {MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
            )

        logger.info(f"File upload received: '{filename}' ({len(file_bytes)} bytes), vendor: '{vendor_name}'")
        return resume_service.parse_resume(file_bytes, filename, vendor_name)
