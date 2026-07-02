from sqlalchemy import Column, Integer, String, Text, JSON, DateTime, func
from app.clients.database import Base

class JobDescriptionModel(Base):
    __tablename__ = "job_descriptions"

    id = Column(Integer, primary_key=True, index=True)
    job_title = Column(String(255), nullable=False)
    experience = Column(String(100), nullable=False)
    employment_type = Column(String(100), nullable=False)
    location = Column(String(255), nullable=False)
    budget = Column(String(100), nullable=True)
    client_name = Column(String(255), nullable=True)
    priority = Column(String(50), nullable=True)
    
    # Input Skills
    primary_skills = Column(JSON, nullable=False)
    secondary_skills = Column(JSON, nullable=True)

    # Generated Output Fields
    summary = Column(Text, nullable=False)
    responsibilities = Column(JSON, nullable=False)
    required_skills = Column(JSON, nullable=False)
    preferred_skills = Column(JSON, nullable=True)
    qualification = Column(Text, nullable=False)
    benefits = Column(JSON, nullable=True)
    about_client = Column(Text, nullable=True)
    equal_opportunity_statement = Column(Text, nullable=True)

    created_at = Column(DateTime, default=func.now(), nullable=False)
