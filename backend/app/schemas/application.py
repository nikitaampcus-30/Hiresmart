from pydantic import BaseModel
from typing import List, Optional


class ApplicationBase(BaseModel):
    job_id: str
    status: str
    match_score: Optional[int] = None
    experience_years: Optional[int] = None
    skills: Optional[List[str]] = []


class ApplicationCreate(ApplicationBase):
    candidate_id: str


class ApplicationRead(ApplicationBase):
    id: str
    candidate_id: str

    class Config:
        orm_mode = True
