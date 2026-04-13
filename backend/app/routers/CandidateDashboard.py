from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel
from enum import Enum

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/dashboard", tags=["Candidate Dashboard"])


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class ApplicationStatus(str, Enum):
    SHORTLISTED = "Shortlisted"
    APPLIED = "Applied"
    REJECTED = "Rejected"
    INTERVIEW = "Interview"
    OFFER = "Offer"


# ---------------------------------------------------------------------------
# Response Schemas
# ---------------------------------------------------------------------------

class DashboardStatsResponse(BaseModel):
    applications: int
    shortlisted: int
    matched_jobs: int
    profile_strength: int  # percentage 0–100

    class Config:
        from_attributes = True


class SkillTag(BaseModel):
    name: str


class RecommendedJobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    match_percentage: int
    skills: List[SkillTag]
    is_remote: bool

    class Config:
        from_attributes = True


class RecentApplicationResponse(BaseModel):
    id: int
    job_title: str
    company: str
    applied_date: date
    status: ApplicationStatus

    class Config:
        from_attributes = True


class CandidateDashboardResponse(BaseModel):
    candidate_name: str
    stats: DashboardStatsResponse
    recommended_jobs: List[RecommendedJobResponse]
    recent_applications: List[RecentApplicationResponse]
    skills: List[SkillTag]


# ---------------------------------------------------------------------------
# Mock DB / dependency placeholder
# ---------------------------------------------------------------------------

def get_db():
    """Replace with your actual DB session dependency."""
    raise NotImplementedError("Attach your database session here.")


def get_current_candidate(db: Session = Depends(get_db)):
    """Replace with your actual auth / JWT dependency."""
    raise NotImplementedError("Attach your auth dependency here.")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get(
    "/",
    response_model=CandidateDashboardResponse,
    summary="Full candidate dashboard",
    description=(
        "Returns all data needed to render the candidate dashboard: "
        "summary stats, recommended jobs, recent applications, and skills."
    ),
)
def get_candidate_dashboard(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Aggregate endpoint – single request loads the entire dashboard.

    Business rules reflected from the UI:
    - `stats.profile_strength` is an integer percentage (e.g. 85).
    - `recommended_jobs` are ordered by `match_percentage` descending.
    - `recent_applications` are ordered by `applied_date` descending,
      limited to the 5 most recent.
    - `skills` are the candidate's profile skills shown in the footer strip.
    """
    # TODO: replace stubs with real DB queries / service calls
    stats = _get_dashboard_stats(candidate.id, db)
    recommended_jobs = _get_recommended_jobs(candidate.id, db, limit=10)
    recent_applications = _get_recent_applications(candidate.id, db, limit=5)
    skills = _get_candidate_skills(candidate.id, db)

    return CandidateDashboardResponse(
        candidate_name=candidate.full_name,
        stats=stats,
        recommended_jobs=recommended_jobs,
        recent_applications=recent_applications,
        skills=skills,
    )


@router.get(
    "/stats",
    response_model=DashboardStatsResponse,
    summary="Dashboard summary stats",
    description=(
        "Returns the four KPI cards: total applications, shortlisted count, "
        "matched jobs count, and profile strength percentage."
    ),
)
def get_dashboard_stats(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    return _get_dashboard_stats(candidate.id, db)


@router.get(
    "/recommended-jobs",
    response_model=List[RecommendedJobResponse],
    summary="AI-matched recommended jobs",
    description=(
        "Returns jobs ranked by match percentage for the authenticated candidate. "
        "Use `limit` to control page size."
    ),
)
def get_recommended_jobs(
    limit: int = 10,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    return _get_recommended_jobs(candidate.id, db, limit=limit)


@router.get(
    "/recent-applications",
    response_model=List[RecentApplicationResponse],
    summary="Recent job applications",
    description=(
        "Returns the candidate's most recent applications ordered by date descending. "
        "Each item includes the current status (Shortlisted / Applied / Rejected / etc.)."
    ),
)
def get_recent_applications(
    limit: int = 5,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    return _get_recent_applications(candidate.id, db, limit=limit)


@router.get(
    "/skills",
    response_model=List[SkillTag],
    summary="Candidate skill tags",
    description="Returns the list of skills extracted from the candidate's profile / resume.",
)
def get_candidate_skills(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    return _get_candidate_skills(candidate.id, db)


# ---------------------------------------------------------------------------
# Private helpers  (replace with real ORM queries / service layer)
# ---------------------------------------------------------------------------

def _get_dashboard_stats(candidate_id: int, db: Session) -> DashboardStatsResponse:
    """
    Query aggregates from the DB.

    Example ORM queries (SQLAlchemy):

        from models import Application, Job, CandidateProfile

        total_apps = db.query(Application).filter_by(candidate_id=candidate_id).count()

        shortlisted = (
            db.query(Application)
            .filter_by(candidate_id=candidate_id, status=ApplicationStatus.SHORTLISTED)
            .count()
        )

        matched_jobs = (
            db.query(Job)
            .filter(Job.match_scores.any(candidate_id=candidate_id))
            .count()
        )

        profile = db.query(CandidateProfile).filter_by(candidate_id=candidate_id).first()
        profile_strength = profile.strength_pct if profile else 0
    """
    raise NotImplementedError


def _get_recommended_jobs(
    candidate_id: int, db: Session, limit: int
) -> List[RecommendedJobResponse]:
    """
    Fetch jobs with pre-computed match scores for the candidate.

    Example ORM query:

        from models import Job, JobMatchScore

        rows = (
            db.query(Job, JobMatchScore.match_pct)
            .join(JobMatchScore, Job.id == JobMatchScore.job_id)
            .filter(JobMatchScore.candidate_id == candidate_id)
            .order_by(JobMatchScore.match_pct.desc())
            .limit(limit)
            .all()
        )

        return [
            RecommendedJobResponse(
                id=job.id,
                title=job.title,
                company=job.company.name,
                location=job.location,
                match_percentage=pct,
                skills=[SkillTag(name=s.name) for s in job.skills],
                is_remote=job.is_remote,
            )
            for job, pct in rows
        ]
    """
    raise NotImplementedError


def _get_recent_applications(
    candidate_id: int, db: Session, limit: int
) -> List[RecentApplicationResponse]:
    """
    Fetch the most recent applications for the candidate.

    Example ORM query:

        from models import Application, Job

        rows = (
            db.query(Application)
            .filter_by(candidate_id=candidate_id)
            .order_by(Application.applied_date.desc())
            .limit(limit)
            .all()
        )

        return [
            RecentApplicationResponse(
                id=app.id,
                job_title=app.job.title,
                company=app.job.company.name,
                applied_date=app.applied_date,
                status=app.status,
            )
            for app in rows
        ]
    """
    raise NotImplementedError


def _get_candidate_skills(candidate_id: int, db: Session) -> List[SkillTag]:
    """
    Fetch skills from the candidate's profile.

    Example ORM query:

        from models import CandidateSkill

        rows = (
            db.query(CandidateSkill)
            .filter_by(candidate_id=candidate_id)
            .order_by(CandidateSkill.display_order)
            .all()
        )

        return [SkillTag(name=s.skill.name) for s in rows]
    """
    raise NotImplementedError