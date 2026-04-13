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

class ApplicationStatus(str, Enum):
    APPLIED = "Applied"
    SHORTLISTED = "Shortlisted"
    INTERVIEW = "Interview"
    SELECTED = "Selected"
    REJECTED = "Rejected"
    WITHDRAWN = "Withdrawn"
    OFFER = "Offer"


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    job_title: str
    company: str
    match_percentage: Optional[int]
    status: ApplicationStatus
    applied_date: date
    notes: Optional[str] = None

    class Config:
        from_attributes = True


class ApplicationListResponse(BaseModel):
    total: int
    applications: List[ApplicationResponse]


class ApplicationStatusCounts(BaseModel):
    all: int
    applied: int
    shortlisted: int
    interview: int
    selected: int
    rejected: int
    offer: int


class ApplyRequest(BaseModel):
    job_id: int


class StatusUpdateRequest(BaseModel):
    status: ApplicationStatus
    notes: Optional[str] = None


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

@router.get(
    "/",
    response_model=ApplicationListResponse,
    summary="List my applications with optional status filter",
)
def list_applications(
    status: Optional[ApplicationStatus] = Query(None, description="Filter by status tab"),
    q: Optional[str] = Query(None, description="Search by job title or company"),
    order_by: str = Query("applied_date", description="applied_date | match_percentage | status"),
    order_dir: str = Query("desc", description="asc | desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Application, Job, JobMatchScore
    from sqlalchemy import func

    query = (
        db.query(Application, Job, JobMatchScore.match_pct)
        .join(Job, Application.job_id == Job.id)
        .outerjoin(JobMatchScore,
            (JobMatchScore.job_id == Job.id) &
            (JobMatchScore.candidate_id == current_user.id))
        .filter(Application.candidate_id == current_user.id)
    )

    if status:
        query = query.filter(Application.status == status)
    if q:
        query = query.filter(
            Job.title.ilike(f"%{q}%") | Job.company.ilike(f"%{q}%")
        )

    total = query.count()
    rows  = query.offset((page - 1) * page_size).limit(page_size).all()

    return ApplicationListResponse(
        total=total,
        applications=[
            ApplicationResponse(
                id=app.id, job_id=job.id, job_title=job.title,
                company=job.company, match_percentage=pct,
                status=app.status, applied_date=app.applied_date,
            )
            for app, job, pct in rows
        ],
    )
    """
    raise NotImplementedError


@router.get(
    "/counts",
    response_model=ApplicationStatusCounts,
    summary="Count applications per status tab",
)
def get_status_counts(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Application
    from sqlalchemy import func

    rows = (
        db.query(Application.status, func.count(Application.id))
        .filter_by(candidate_id=current_user.id)
        .group_by(Application.status)
        .all()
    )
    counts = {r[0]: r[1] for r in rows}
    total  = sum(counts.values())

    return ApplicationStatusCounts(
        all=total,
        applied=counts.get(ApplicationStatus.APPLIED, 0),
        shortlisted=counts.get(ApplicationStatus.SHORTLISTED, 0),
        interview=counts.get(ApplicationStatus.INTERVIEW, 0),
        selected=counts.get(ApplicationStatus.SELECTED, 0),
        rejected=counts.get(ApplicationStatus.REJECTED, 0),
        offer=counts.get(ApplicationStatus.OFFER, 0),
    )
    """
    raise NotImplementedError


@router.post(
    "/",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Apply to a job",
)
def apply_to_job(
    payload: ApplyRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Application, Job
    from datetime import date

    job = db.query(Job).filter_by(id=payload.job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")

    existing = db.query(Application).filter_by(
        job_id=payload.job_id, candidate_id=current_user.id
    ).first()
    if existing:
        raise HTTPException(409, "Already applied to this job")

    app = Application(
        job_id=payload.job_id,
        candidate_id=current_user.id,
        status=ApplicationStatus.APPLIED,
        applied_date=date.today(),
    )
    db.add(app); db.commit(); db.refresh(app)
    return app
    """
    raise NotImplementedError


@router.get("/{application_id}", response_model=ApplicationResponse, summary="Get application detail")
def get_application(
    application_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Application
    app = db.query(Application).filter_by(
        id=application_id, candidate_id=current_user.id
    ).first()
    if not app:
        raise HTTPException(404, "Application not found")
    return app
    """
    raise NotImplementedError


@router.patch(
    "/{application_id}/status",
    response_model=ApplicationResponse,
    summary="Update application status (recruiter / admin)",
)
def update_application_status(
    application_id: int,
    payload: StatusUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO: verify recruiter/admin role
    from models import Application
    app = db.query(Application).filter_by(id=application_id).first()
    if not app:
        raise HTTPException(404, "Application not found")
    app.status = payload.status
    if payload.notes:
        app.notes = payload.notes
    db.commit(); db.refresh(app)
    return app
    """
    raise NotImplementedError


@router.delete(
    "/{application_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Withdraw application",
)
def withdraw_application(
    application_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Application
    app = db.query(Application).filter_by(
        id=application_id, candidate_id=current_user.id
    ).first()
    if not app:
        raise HTTPException(404, "Application not found")
    if app.status != ApplicationStatus.APPLIED:
        raise HTTPException(409, f"Cannot withdraw application with status '{app.status}'")
    app.status = ApplicationStatus.WITHDRAWN
    db.commit()
    """
    raise NotImplementedError