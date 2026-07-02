from fastapi import APIRouter
from app.api.v1.resume import router as resume_router
from app.api.v1.job import router as job_router

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(resume_router)
api_router.include_router(job_router)


