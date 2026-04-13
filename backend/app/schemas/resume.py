from pydantic import BaseModel
from typing import List, Optional


class EducationSchema(BaseModel):
    degree: str
    institution: str
    year: str


class ExperienceSchema(BaseModel):
    title: str
    company: str
    duration: str
    description: str


class ResumeBase(BaseModel):
    file_name: str
    file_path: str
    summary: Optional[str] = None
    skills: Optional[List[str]] = []
    education: Optional[List[EducationSchema]] = []
    experience: Optional[List[ExperienceSchema]] = []


class ResumeCreate(ResumeBase):
    pass


class ResumeRead(ResumeBase):
    id: str
    user_id: str

    class Config:
        orm_mode = True
