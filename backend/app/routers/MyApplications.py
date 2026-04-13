from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel
from enum import Enum

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/applications", tags=["My Applications"])


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class ApplicationStatus(str, Enum):
    ALL = "All"                 # UI filter tab – not stored in DB
    APPLIED = "Applied"
    SHORTLISTED = "Shortlisted"
    REJECTED = "Rejected"
    SELECTED = "Selected"
    INTERVIEW = "Interview"
    OFFER = "Offer"


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ApplicationRowResponse(BaseModel):
    """One row in the My Applications table."""
    id: int
    job_id: int
    job_title: str              # "Job Title" column
    company: str                # "Company" column
    match_percentage: int       # "Match" column  – e.g. 92
    status: ApplicationStatus   # "Status" column – coloured badge
    applied_date: date          # "Applied" column

    class Config:
        from_attributes = True


class ApplicationsListResponse(BaseModel):
    total: int                              # "3 total applications" subtitle
    jobs: List[ApplicationRowResponse]


class ApplicationDetailResponse(ApplicationRowResponse):
    """Extended fields available on a detail / drawer view."""
    location: str
    workplace_type: str
    matched_skills: List[str]
    notes: Optional[str] = None            # recruiter / internal notes


class WithdrawResponse(BaseModel):
    application_id: int
    withdrawn: bool


# ---------------------------------------------------------------------------
# Dependency stubs
# ---------------------------------------------------------------------------

def get_db():
    """Yield a SQLAlchemy session."""
    raise NotImplementedError("Attach your DB session dependency.")


def get_current_candidate(db: Session = Depends(get_db)):
    """Return the authenticated candidate from JWT / session."""
    raise NotImplementedError("Attach your auth dependency.")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get(
    "/",
    response_model=ApplicationsListResponse,
    summary="List my applications",
    description=(
        "Returns all applications for the authenticated candidate. "
        "Supports filtering by status (maps to the All / Applied / Shortlisted / "
        "Rejected / Selected tab strip in the UI) and free-text search across "
        "job title and company name."
    ),
)
def list_applications(
    # ── filter params (map directly to the tab-strip + search bar) ────────
    status: Optional[ApplicationStatus] = Query(
        None,
        description=(
            "Filter by application status. Omit or pass 'All' to return every status. "
            "Maps to the tab buttons: All | Applied | Shortlisted | Rejected | Selected."
        ),
    ),
    q: Optional[str] = Query(
        None,
        description="Free-text search across job title and company name.",
        example="backend",
    ),
    # ── sorting ────────────────────────────────────────────────────────────
    order_by: str = Query(
        "applied_date",
        description="Sort field: 'applied_date' | 'match_percentage' | 'status' | 'job_title'.",
    ),
    order_dir: str = Query(
        "desc",
        description="Sort direction: 'asc' | 'desc'.",
    ),
    # ── pagination ─────────────────────────────────────────────────────────
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query skeleton:

        from models import Application, Job, JobMatchScore

        query = (
            db.query(Application, Job, JobMatchScore.match_pct)
            .join(Job, Application.job_id == Job.id)
            .outerjoin(
                JobMatchScore,
                (JobMatchScore.job_id == Job.id) &
                (JobMatchScore.candidate_id == candidate.id),
            )
            .filter(Application.candidate_id == candidate.id)
        )

        # Tab strip filter (skip when status is None or ALL)
        if status and status != ApplicationStatus.ALL:
            query = query.filter(Application.status == status)

        # Search bar
        if q:
            query = query.filter(
                Job.title.ilike(f"%{q}%") | Job.company.name.ilike(f"%{q}%")
            )

        total = query.count()

        sort_map = {
            "applied_date":     Application.applied_date,
            "match_percentage": JobMatchScore.match_pct,
            "status":           Application.status,
            "job_title":        Job.title,
        }
        col = sort_map.get(order_by, Application.applied_date)
        col = col.asc() if order_dir == "asc" else col.desc()

        rows = query.order_by(col).offset((page - 1) * page_size).limit(page_size).all()

        applications = [
            ApplicationRowResponse(
                id=app.id,
                job_id=job.id,
                job_title=job.title,
                company=job.company.name,
                match_percentage=pct or 0,
                status=app.status,
                applied_date=app.applied_date,
            )
            for app, job, pct in rows
        ]
        return ApplicationsListResponse(total=total, jobs=applications)
    """
    raise NotImplementedError


@router.get(
    "/counts",
    response_model=dict,
    summary="Application counts per status tab",
    description=(
        "Returns counts for each status tab so the UI can display "
        "badge numbers on All / Applied / Shortlisted / Rejected / Selected."
    ),
)
def get_application_counts(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query:

        from models import Application
        from sqlalchemy import func

        rows = (
            db.query(Application.status, func.count(Application.id))
            .filter_by(candidate_id=candidate.id)
            .group_by(Application.status)
            .all()
        )

        counts = {r.status: r[1] for r in rows}
        counts["All"] = sum(counts.values())
        return counts

    Returns e.g.:
        { "All": 3, "Applied": 1, "Shortlisted": 1, "Rejected": 1 }
    """
    raise NotImplementedError


@router.get(
    "/{application_id}",
    response_model=ApplicationDetailResponse,
    summary="Get single application detail",
    description="Returns extended detail for one application row (for a side drawer / detail view).",
)
def get_application_detail(
    application_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query:

        from models import Application, Job, JobMatchScore, CandidateSkill

        app = (
            db.query(Application)
            .filter_by(id=application_id, candidate_id=candidate.id)
            .first()
        )
        if not app:
            raise HTTPException(404, "Application not found")

        job   = app.job
        score = (
            db.query(JobMatchScore)
            .filter_by(job_id=job.id, candidate_id=candidate.id)
            .first()
        )
        candidate_skill_names = {
            s.skill.name
            for s in db.query(CandidateSkill).filter_by(candidate_id=candidate.id)
        }
        matched = [s.name for s in job.skills if s.name in candidate_skill_names]

        return ApplicationDetailResponse(
            id=app.id,
            job_id=job.id,
            job_title=job.title,
            company=job.company.name,
            match_percentage=score.match_pct if score else 0,
            status=app.status,
            applied_date=app.applied_date,
            location=job.location,
            workplace_type=job.workplace_type,
            matched_skills=matched,
            notes=app.notes,
        )
    """
    raise NotImplementedError


@router.delete(
    "/{application_id}",
    response_model=WithdrawResponse,
    summary="Withdraw an application",
    description=(
        "Withdraws (soft-deletes) an application. "
        "Only applications with status 'Applied' can be withdrawn; "
        "returns 409 for Shortlisted / Selected / Rejected."
    ),
)
def withdraw_application(
    application_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example logic:

        from models import Application

        app = (
            db.query(Application)
            .filter_by(id=application_id, candidate_id=candidate.id)
            .first()
        )
        if not app:
            raise HTTPException(404, "Application not found")

        if app.status != ApplicationStatus.APPLIED:
            raise HTTPException(
                409,
                f"Cannot withdraw an application with status '{app.status}'."
            )

        app.is_withdrawn = True          # soft delete
        db.commit()
        return WithdrawResponse(application_id=app.id, withdrawn=True)
    """
    raise NotImplementedError