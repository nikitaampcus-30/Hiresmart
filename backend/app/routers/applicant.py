# ============================================================
# HireSmart — Applicants Router (Recruiter Side)
# File: router/applicant.py
# Reuses: models/application.py, models/user.py, models/job.py,
#         models/resume.py, schemas/application.py
# ============================================================

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional
from uuid import UUID

from app.core.database import get_db
from app.middleware.auth import get_current_recruiter
from app.models.application import Application
from app.models.user import User
from app.models.job import Job
from app.models.resume import Resume

router = APIRouter(
    prefix="/api/v1/applicants",
    tags=["Applicants"],
)


# ── shared helpers ───────────────────────────────────────────

def _base_query(db: Session, recruiter_id: str):
    """Join Application → User → Job scoped to this recruiter."""
    return (
        db.query(Application, User, Job)
        .join(User, User.id == Application.candidate_id)
        .join(Job,  Job.id  == Application.job_id)
        .filter(Job.recruiter_id == recruiter_id)
    )


def _row_to_dict(app, user, job, resume):
    """Flat dict powering every table row in the Applicants view."""
    return {
        "id":               str(app.id),
        "candidate_id":     str(app.candidate_id),
        "name":             user.name,               # Candidate column
        "email":            user.email,              # Candidate sub-line
        "job_id":           str(app.job_id),
        "job_title":        job.title,               # Job column
        "match_score":      app.match_score,         # "92% match" badge
        "skills":           getattr(job, "required_skills", []) or [],  # Skills chips
        "experience_years": app.experience_years,
        "status":           app.status,              # status badge + dropdown
        "resume_url":       resume.file_path if resume else None,  # 📄 icon
        "applied_at":       app.applied_at,
    }


def _get_resume_map(db: Session, rows):
    ids = [str(u.id) for _, u, _ in rows]
    return {
        str(r.user_id): r
        for r in db.query(Resume).filter(Resume.user_id.in_(ids)).all()
    }


# ─────────────────────────────────────────────
# GET /api/v1/applicants
# Powers: table rows, "8 total applicants" count,
#         search bar, All|Applied|Shortlisted|Rejected|Selected tabs
# ─────────────────────────────────────────────

@router.get("", summary="List all applicants")
def list_applicants(
    search: Optional[str] = Query(None, description="Search by name or job title"),
    status: Optional[str] = Query(None, enum=["applied", "shortlisted", "rejected", "selected"]),
    page:  int = Query(1,  ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_recruiter = Depends(get_current_recruiter),
):
    query = _base_query(db, str(current_recruiter.id))

    if search:
        t = f"%{search}%"
        query = query.filter(or_(User.name.ilike(t), Job.title.ilike(t)))

    if status:
        query = query.filter(Application.status == status)

    total = query.count()
    rows  = query.offset((page - 1) * limit).limit(limit).all()
    rmap  = _get_resume_map(db, rows)

    return {
        "total":      total,
        "page":       page,
        "limit":      limit,
        "applicants": [_row_to_dict(a, u, j, rmap.get(str(u.id))) for a, u, j in rows],
    }


# ─────────────────────────────────────────────
# GET /api/v1/applicants/{application_id}
# Powers: 📄 resume icon click → full detail
# ─────────────────────────────────────────────

@router.get("/{application_id}", summary="Get single applicant")
def get_applicant(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_recruiter = Depends(get_current_recruiter),
):
    row = (
        _base_query(db, str(current_recruiter.id))
        .filter(Application.id == str(application_id))
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Applicant not found")

    app, user, job = row
    resume = db.query(Resume).filter(Resume.user_id == app.candidate_id).first()
    return _row_to_dict(app, user, job, resume)


# ─────────────────────────────────────────────
# PATCH /api/v1/applicants/{application_id}/status
# Powers: status dropdown → Applied|Shortlisted|Rejected|Selected
# ─────────────────────────────────────────────

@router.patch("/{application_id}/status", summary="Update applicant status")
def update_status(
    application_id: UUID,
    payload: dict,   # { "status": "shortlisted" }
    db: Session = Depends(get_db),
    current_recruiter = Depends(get_current_recruiter),
):
    VALID = {"applied", "shortlisted", "rejected", "selected"}
    if payload.get("status") not in VALID:
        raise HTTPException(status_code=422, detail=f"Status must be one of {VALID}")

    row = (
        _base_query(db, str(current_recruiter.id))
        .filter(Application.id == str(application_id))
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Applicant not found")

    app, user, job = row
    app.status = payload["status"]
    db.commit()
    db.refresh(app)

    resume = db.query(Resume).filter(Resume.user_id == app.candidate_id).first()
    return _row_to_dict(app, user, job, resume)