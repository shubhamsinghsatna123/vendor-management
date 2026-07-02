from pydantic import BaseModel, Field
from typing import List, Optional

class PersonalDetailsSchema(BaseModel):
    linkedin: Optional[str] = "N/A"
    github: Optional[str] = "N/A"
    address: Optional[str] = "N/A"

class ProfessionalDetailsSchema(BaseModel):
    relevant_experience: Optional[str] = "N/A"
    notice_period: Optional[str] = "N/A"
    current_location: Optional[str] = "N/A"
    preferred_location: Optional[str] = "N/A"

class SkillsSchema(BaseModel):
    primary_skills: List[str] = []
    secondary_skills: List[str] = []
    programming_languages: List[str] = []
    frameworks: List[str] = []
    databases: List[str] = []
    cloud_technologies: List[str] = []
    tools: List[str] = []
    soft_skills: List[str] = []

class EducationSchema(BaseModel):
    degree: str
    college: Optional[str] = "N/A"
    university: Optional[str] = "N/A"
    passing_year: Optional[str] = "N/A"

class ProjectSchema(BaseModel):
    project_name: str
    description: str
    technologies_used: List[str] = []
    role: Optional[str] = "N/A"
    duration: Optional[str] = "N/A"

class ResumeParseResponse(BaseModel):
    name: str = Field(..., description="Candidate's full name")
    email: str = Field(..., description="Primary email address")
    phone: str = Field(..., description="Mobile number")
    experience: str = Field(..., description="Total professional experience in years")
    current_company: str = Field(..., description="Current or most recent employer company name")
    designation: str = Field(..., description="Current or most recent designation")
    personal_details: PersonalDetailsSchema
    professional_details: ProfessionalDetailsSchema
    skills: SkillsSchema
    education: List[EducationSchema] = []
    certifications: List[str] = []
    projects: List[ProjectSchema] = []
    summary: str = Field(..., description="Professional candidate summary")
