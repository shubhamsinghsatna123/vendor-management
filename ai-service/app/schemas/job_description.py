from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional

class JobDescriptionRequest(BaseModel):
    jobTitle: str = Field(..., min_length=1)
    experience: str = Field(..., min_length=1)
    employmentType: str = Field(..., min_length=1)
    location: str = Field(..., min_length=1)
    budget: Optional[str] = None
    clientName: Optional[str] = None
    priority: Optional[str] = "MEDIUM"
    primarySkills: List[str] = Field(..., min_length=1)
    secondarySkills: Optional[List[str]] = []
    responsibilities: Optional[List[str]] = []
    benefits: Optional[List[str]] = []

class JobDescriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[str] = None
    summary: str
    responsibilities: List[str]
    requiredSkills: List[str]
    preferredSkills: List[str] = []
    qualification: str
    experience: str
    benefits: List[str] = []
    aboutClient: Optional[str] = None
    equalOpportunityStatement: Optional[str] = None

