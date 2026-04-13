# ============================================================
# HireSmart — Create Job Router
# File: router/createJob.py
# ============================================================

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.middleware.auth import get_current_recruiter
from app.schemas.job import JobCreate, JobRead
from app.services.createJobService import create_job

router = APIRouter(
    prefix="/api/v1/jobs",
    tags=["Create Job"],
)


# POST /api/v1/jobs
# Triggered by the "Create Job" submit button.
# Accepts: title, description, required_skills, min_experience, location, job_type
# Sets:    status = "draft", applicants_count = 0

@router.post(
    "",
    response_model=JobRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new job posting",
)
def create_new_job(
    payload: JobCreate,
    db: Session = Depends(get_db),
    current_recruiter = Depends(get_current_recruiter),
):
    return create_job(db=db, recruiter_id=str(current_recruiter.id), payload=payload)