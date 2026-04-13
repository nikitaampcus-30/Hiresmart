from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from typing import List, Optional
from enum import Enum

router = APIRouter()


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class WorkplaceType(str, Enum):
    REMOTE = "Remote"
    HYBRID = "Hybrid"
    ONSITE = "Onsite"


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class SkillTag(BaseModel):
    name: str


class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    workplace_type: WorkplaceType
    short_description: str
    full_description: str
    skills: List[str]
    experience_years_label: str     # e.g. "3+ years"
    posted_date: date
    match_percentage: Optional[int] = None   # None until candidate has a resume

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    total: int
    jobs: List[JobResponse]


class JobCreateRequest(BaseModel):
    title: str
    company: str
    location: str
    workplace_type: WorkplaceType
    short_description: str
    full_description: str
    skills: List[str]
    experience_years_label: str


# ---------------------------------------------------------------------------
# Dependency stubs
# ---------------------------------------------------------------------------

def get_db():
    raise NotImplementedError("Attach your DB session dependency.")


def get_current_user(db: Session = Depends(get_db)):
    raise NotImplementedError("Attach your auth dependency.")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get("/", response_model=JobListResponse, summary="List / search all jobs")
def list_jobs(
    q: Optional[str] = Query(None, description="Search by title or skill"),
    location: Optional[str] = Query(None, description="Filter by location"),
    workplace_type: Optional[WorkplaceType] = Query(None),
    skills: Optional[List[str]] = Query(None, description="Required skills"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Job, JobMatchScore

    query = db.query(Job)
    if q:
        query = query.filter(Job.title.ilike(f"%{q}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if workplace_type:
        query = query.filter_by(workplace_type=workplace_type)
    if skills:
        for skill in skills:
            query = query.filter(Job.skills.any(name=skill))

    total = query.count()
    rows  = query.offset((page - 1) * page_size).limit(page_size).all()
    return JobListResponse(total=total, jobs=rows)
    """
    raise NotImplementedError


@router.get("/{job_id}", response_model=JobResponse, summary="Get job detail")
def get_job(
    job_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Job
    job = db.query(Job).filter_by(id=job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    return job
    """
    raise NotImplementedError


@router.post(
    "/",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a job listing (admin / recruiter)",
)
def create_job(
    payload: JobCreateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO: verify current_user has recruiter/admin role
    from models import Job
    job = Job(**payload.dict())
    db.add(job); db.commit(); db.refresh(job)
    return job
    """
    raise NotImplementedError


@router.put("/{job_id}", response_model=JobResponse, summary="Update a job listing")
def update_job(
    job_id: int,
    payload: JobCreateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Job
    job = db.query(Job).filter_by(id=job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    for k, v in payload.dict().items():
        setattr(job, k, v)
    db.commit(); db.refresh(job)
    return job
    """
    raise NotImplementedError


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a job listing")
def delete_job(
    job_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Job
    job = db.query(Job).filter_by(id=job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    db.delete(job); db.commit()
    """
    raise NotImplementedError