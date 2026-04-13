from pydantic import BaseModel
from typing import List, Optional


class JobBase(BaseModel):
    company: str
    title: str
    description: str
    required_skills: Optional[List[str]] = []
    min_experience: int
    location: str
    job_type: str
    status: str


class JobCreate(JobBase):
    pass


class JobRead(JobBase):
    id: str
    recruiter_id: str

    class Config:
        orm_mode = True
