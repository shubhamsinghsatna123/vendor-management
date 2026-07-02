from fastapi import APIRouter
from app.controllers.job_description_controller import JobDescriptionController
from app.schemas.job_description import JobDescriptionRequest, JobDescriptionResponse

router = APIRouter(prefix="/job", tags=["job"])

@router.post(
    "/generate",
    response_model=JobDescriptionResponse
)
async def generate_job_description(
    request: JobDescriptionRequest
):
    """
    Generate an ATS-optimized Job Description using AI based on specifications,
    and persist it to the database.
    """
    return await JobDescriptionController.generate_and_save(request)

