"""
Real-time data schema for completeness.
This complements existing schemas with full type definitions.
"""

from pydantic import BaseModel
from typing import List, Optional
from datetime import date


class JobTypeEnum(str):
    REMOTE = "Remote"
    HYBRID = "Hybrid"
    ONSITE = "Onsite"


class JobStatusEnum(str):
    DRAFT = "Draft"
    ACTIVE = "Active"
    CLOSED = "Closed"


class CompletedJob(BaseModel):
    """Full job schema with all required fields for real-time operations."""
    id: str
    recruiter_id: str
    recruiter_name: str
    company: str
    title: str
    description: str
    required_skills: List[str]
    min_experience: int
    location: str
    job_type: JobTypeEnum  # Restricts to: Remote | Hybrid | Onsite
    status: JobStatusEnum  # Restricts to: Draft | Active | Closed
    applicant_count: int
    created_at: str

    class Config:
        use_enum_values = True
        from_attributes = True


class ApplicationStatusEnum(str):
    APPLIED = "Applied"
    SHORTLISTED = "Shortlisted"
    REJECTED = "Rejected"
    SELECTED = "Selected"


class JobCreationPayload(BaseModel):
    """Payload for job creation with required fields."""
    title: str
    description: str
    required_skills: List[str]
    min_experience: int
    location: str
    job_type: JobTypeEnum  # Must be Remote | Hybrid | Onsite
    company: str = "My Company"  # Default value
    status: JobStatusEnum = JobStatusEnum.DRAFT  # Default to Draft


class ApplicationUpdate(BaseModel):
    """Payload for updating application status."""
    status: ApplicationStatusEnum
    notes: Optional[str] = None
