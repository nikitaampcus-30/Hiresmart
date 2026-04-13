from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel
from enum import Enum

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/jobs", tags=["Browse Jobs"])


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class WorkplaceType(str, Enum):
    REMOTE = "Remote"
    HYBRID = "Hybrid"
    ONSITE = "Onsite"


class ApplicationStatus(str, Enum):
    APPLIED = "Applied"
    SHORTLISTED = "Shortlisted"
    REJECTED = "Rejected"
    INTERVIEW = "Interview"
    OFFER = "Offer"


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class JobListItemResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    workplace_type: WorkplaceType
    description: str                    # short blurb shown on card
    skills: List[str]                   # skill tag chips
    experience_years_label: str         # e.g. "3+ years"
    posted_date: date
    match_percentage: Optional[int]     # None if candidate has no resume

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    total: int                          # "4 jobs available" counter
    jobs: List[JobListItemResponse]


class JobDetailResponse(JobListItemResponse):
    full_description: str               # expanded description for detail view
    is_shortlisted: bool
    has_applied: bool


class ApplyResponse(BaseModel):
    application_id: int
    job_id: int
    status: ApplicationStatus
    applied_date: date


class ShortlistResponse(BaseModel):
    job_id: int
    is_shortlisted: bool


# ---------------------------------------------------------------------------
# Dependency stubs
# ---------------------------------------------------------------------------

def get_db():
    """Yield a SQLAlchemy session."""
    raise NotImplementedError("Attach your DB session dependency.")


def get_current_candidate(db: Session = Depends(get_db)):
    """Return authenticated candidate from JWT / session."""
    raise NotImplementedError("Attach your auth dependency.")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get(
    "/",
    response_model=JobListResponse,
    summary="Browse & search jobs",
    description=(
        "Returns a paginated, filtered list of jobs. "
        "Supports free-text search across title and skills, "
        "location filter, workplace type filter, and ordering by match score. "
        "Each result includes the candidate-specific match percentage when available."
    ),
)
def browse_jobs(
    # ── search / filter params (mirrors the UI search bar + location filter) ──
    q: Optional[str] = Query(
        None,
        description="Free-text search across job title and required skills.",
        example="backend engineer",
    ),
    location: Optional[str] = Query(
        None,
        description="Filter by city, state, or 'Remote'.",
        example="San Francisco, CA",
    ),
    workplace_type: Optional[WorkplaceType] = Query(
        None,
        description="Filter by Remote / Hybrid / Onsite.",
    ),
    skills: Optional[List[str]] = Query(
        None,
        description="Filter jobs that require ALL listed skills.",
        example=["Python", "FastAPI"],
    ),
    min_match: Optional[int] = Query(
        None,
        ge=0,
        le=100,
        description="Only return jobs with match_percentage >= this value.",
    ),
    # ── pagination ────────────────────────────────────────────────────────────
    page: int = Query(1, ge=1, description="Page number (1-based)."),
    page_size: int = Query(20, ge=1, le=100, description="Results per page."),
    # ── sorting ───────────────────────────────────────────────────────────────
    order_by: str = Query(
        "match_percentage",
        description="Sort field: 'match_percentage' | 'posted_date' | 'title'.",
    ),
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query skeleton:

        from models import Job, JobMatchScore, JobSkill

        query = db.query(Job)

        if q:
            query = query.filter(
                Job.title.ilike(f"%{q}%") | Job.skills.any(name=q)
            )
        if location:
            query = query.filter(Job.location.ilike(f"%{location}%"))
        if workplace_type:
            query = query.filter_by(workplace_type=workplace_type)
        if skills:
            for skill in skills:
                query = query.filter(Job.skills.any(name=skill))

        total = query.count()

        # Join match scores for this candidate
        query = (
            query
            .outerjoin(
                JobMatchScore,
                (JobMatchScore.job_id == Job.id) &
                (JobMatchScore.candidate_id == candidate.id),
            )
            .add_columns(JobMatchScore.match_pct)
        )

        if min_match is not None:
            query = query.filter(JobMatchScore.match_pct >= min_match)

        order_col = {
            "match_percentage": JobMatchScore.match_pct.desc(),
            "posted_date":      Job.posted_date.desc(),
            "title":            Job.title.asc(),
        }.get(order_by, JobMatchScore.match_pct.desc())

        rows = query.order_by(order_col).offset((page - 1) * page_size).limit(page_size).all()

        jobs = [
            JobListItemResponse(
                id=job.id,
                title=job.title,
                company=job.company.name,
                location=job.location,
                workplace_type=job.workplace_type,
                description=job.short_description,
                skills=[s.name for s in job.skills],
                experience_years_label=job.experience_label,
                posted_date=job.posted_date,
                match_percentage=pct,
            )
            for job, pct in rows
        ]
        return JobListResponse(total=total, jobs=jobs)
    """
    raise NotImplementedError


@router.get(
    "/{job_id}",
    response_model=JobDetailResponse,
    summary="Get job detail",
    description=(
        "Returns full details for a single job card, including expanded "
        "description, whether the candidate has shortlisted or already applied."
    ),
)
def get_job_detail(
    job_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query:

        from models import Job, JobMatchScore, Application, Shortlist

        job = db.query(Job).filter_by(id=job_id).first()
        if not job:
            raise HTTPException(404, "Job not found")

        match_row = (
            db.query(JobMatchScore)
            .filter_by(job_id=job_id, candidate_id=candidate.id)
            .first()
        )
        is_shortlisted = db.query(Shortlist).filter_by(
            job_id=job_id, candidate_id=candidate.id
        ).first() is not None

        has_applied = db.query(Application).filter_by(
            job_id=job_id, candidate_id=candidate.id
        ).first() is not None

        return JobDetailResponse(
            ...job fields...,
            match_percentage=match_row.match_pct if match_row else None,
            is_shortlisted=is_shortlisted,
            has_applied=has_applied,
        )
    """
    raise NotImplementedError


@router.post(
    "/{job_id}/apply",
    response_model=ApplyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Apply to a job",
    description=(
        "Submits an application for the authenticated candidate. "
        "Corresponds to the 'Apply' button on each job card. "
        "Returns 409 if the candidate has already applied."
    ),
)
def apply_to_job(
    job_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example logic:

        from models import Job, Application
        from datetime import date

        job = db.query(Job).filter_by(id=job_id).first()
        if not job:
            raise HTTPException(404, "Job not found")

        existing = db.query(Application).filter_by(
            job_id=job_id, candidate_id=candidate.id
        ).first()
        if existing:
            raise HTTPException(409, "Already applied to this job")

        application = Application(
            job_id=job_id,
            candidate_id=candidate.id,
            status=ApplicationStatus.APPLIED,
            applied_date=date.today(),
        )
        db.add(application)
        db.commit()
        db.refresh(application)

        return ApplyResponse(
            application_id=application.id,
            job_id=job_id,
            status=application.status,
            applied_date=application.applied_date,
        )
    """
    raise NotImplementedError


@router.post(
    "/{job_id}/shortlist",
    response_model=ShortlistResponse,
    summary="Toggle shortlist (bookmark) on a job",
    description=(
        "Toggles the bookmark icon on a job card. "
        "If the job is not shortlisted it will be added; "
        "if it is already shortlisted it will be removed. "
        "Returns the new shortlist state."
    ),
)
def toggle_shortlist(
    job_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example logic:

        from models import Job, Shortlist

        job = db.query(Job).filter_by(id=job_id).first()
        if not job:
            raise HTTPException(404, "Job not found")

        existing = db.query(Shortlist).filter_by(
            job_id=job_id, candidate_id=candidate.id
        ).first()

        if existing:
            db.delete(existing)
            db.commit()
            return ShortlistResponse(job_id=job_id, is_shortlisted=False)
        else:
            shortlist = Shortlist(job_id=job_id, candidate_id=candidate.id)
            db.add(shortlist)
            db.commit()
            return ShortlistResponse(job_id=job_id, is_shortlisted=True)
    """
    raise NotImplementedError