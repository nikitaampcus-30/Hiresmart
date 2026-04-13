# ============================================================
# HireSmart — Manage Jobs Routes
# File: backend/routes/manage_jobs.py
# Framework: FastAPI
# ============================================================

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.middleware.auth import get_current_recruiter
from app.models.recruiterdashboard import Recruiter
from app.schemas.job import (
    JobCreate,
    JobUpdate,
    JobStatusUpdate,
    JobResponse,
    JobListResponse,
)
from app.services.jobservice import (
    get_all_jobs,
    get_job_by_id,
    create_job,
    update_job,
    update_job_status,
    delete_job,
)

router = APIRouter(
    prefix="/api/v1/manage-jobs",
    tags=["Manage Jobs"],
)


# ─────────────────────────────────────────────
# LIST  — jobs table with search + tab filters
# GET /api/v1/manage-jobs
# ─────────────────────────────────────────────

@router.get(
    "",
    response_model=JobListResponse,
    summary="List all jobs",
    description=(
        "Returns a paginated list of jobs for the authenticated recruiter. "
        "Supports the All / Active / Closed / Draft tab filters and the "
        "search bar (matches job title and location)."
    ),
)
def list_jobs(
    status: Optional[str] = Query(
        None,
        enum=["active", "closed", "draft"],
        description="Filter by status tab. Omit for All.",
    ),
    search: Optional[str] = Query(
        None,
        description="Search by job title or location.",
    ),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return get_all_jobs(
        db=db,
        recruiter_id=current_recruiter.id,
        status=status,
        search=search,
        page=page,
        limit=limit,
    )


# ─────────────────────────────────────────────
# CREATE  — "+ Create Job" button
# POST /api/v1/manage-jobs
# ─────────────────────────────────────────────

@router.post(
    "",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new job",
    description="Creates a new job listing. Defaults to 'draft' status.",
)
def create_new_job(
    payload: JobCreate,
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return create_job(db=db, recruiter_id=current_recruiter.id, payload=payload)


# ─────────────────────────────────────────────
# VIEW  — 👁 eye icon in Actions column
# GET /api/v1/manage-jobs/{job_id}
# ─────────────────────────────────────────────

@router.get(
    "/{job_id}",
    response_model=JobResponse,
    summary="Get a single job",
    description="Fetches full details for one job. Triggered by the view (eye) action.",
)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return get_job_by_id(db=db, job_id=job_id, recruiter_id=current_recruiter.id)


# ─────────────────────────────────────────────
# EDIT  — ✏️ pencil icon in Actions column
# PUT /api/v1/manage-jobs/{job_id}
# ─────────────────────────────────────────────

@router.put(
    "/{job_id}",
    response_model=JobResponse,
    summary="Update a job",
    description="Updates editable fields for a job. Triggered by the edit (pencil) action.",
)
def edit_job(
    job_id: int,
    payload: JobUpdate,
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return update_job(
        db=db, job_id=job_id, recruiter_id=current_recruiter.id, payload=payload
    )


# ─────────────────────────────────────────────
# STATUS  — status badge toggle (Active / Closed / Draft)
# PATCH /api/v1/manage-jobs/{job_id}/status
# ─────────────────────────────────────────────

@router.patch(
    "/{job_id}/status",
    response_model=JobResponse,
    summary="Update job status",
    description=(
        "Changes a job's status. Valid values: active, closed, draft. "
        "Maps to the coloured status badges in the Status column."
    ),
)
def change_job_status(
    job_id: int,
    payload: JobStatusUpdate,
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return update_job_status(
        db=db, job_id=job_id, recruiter_id=current_recruiter.id, payload=payload
    )


# ─────────────────────────────────────────────
# DELETE  — 🗑 trash icon in Actions column
# DELETE /api/v1/manage-jobs/{job_id}
# ─────────────────────────────────────────────

@router.delete(
    "/{job_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a job",
    description=(
        "Permanently deletes a job and all its applicant records. "
        "Triggered by the delete (trash) action in the Actions column."
    ),
)
def remove_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    delete_job(db=db, job_id=job_id, recruiter_id=current_recruiter.id)