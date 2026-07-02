from pydantic import BaseModel, Field
from typing import List, Optional

class DuplicateCheckRequest(BaseModel):
    name: str = Field(..., description="Candidate's full name")
    email: str = Field(..., description="Candidate's email address")
    phone: str = Field(..., description="Candidate's phone number")
    skills: List[str] = Field(default=[], description="Candidate's skills list")
    experience: str = Field(..., description="Candidate's experience level, e.g. 2 Years")
    vendorName: Optional[str] = Field(default="Unknown", description="Vendor trying to upload the candidate")

class DuplicateCheckResponse(BaseModel):
    duplicate: bool = Field(..., description="Whether candidate is duplicate")
    duplicateReason: Optional[str] = Field(None, description="Detailed duplicate detection reason")
    vendorName: Optional[str] = Field(None, description="Name of the vendor who originally uploaded the candidate")
    uploadDate: Optional[str] = Field(None, description="Original upload timestamp in ISO format")
