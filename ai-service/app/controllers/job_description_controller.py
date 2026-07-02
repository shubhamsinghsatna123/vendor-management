import logging
from app.schemas.job_description import JobDescriptionRequest, JobDescriptionResponse
from app.services.job_description_service import job_description_service

logger = logging.getLogger("vms-ai-service.job-description-controller")

class JobDescriptionController:
    @staticmethod
    async def generate_and_save(request: JobDescriptionRequest) -> JobDescriptionResponse:
        logger.info(f"Controller received job generation request for '{request.jobTitle}'")
        return job_description_service.generate_and_save_jd(request)
