from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel
from enum import Enum

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/matched-jobs", tags=["Matched Jobs"])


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

class MatchedSkill(BaseModel):
    """A single skill that the candidate matched on for a given job."""
    name: str                       # e.g. "Python"
    matched: bool                   # True  → shows "Matched on Python" chip
                                    # False → shown as a plain skill tag only

    class Config:
        from_attributes = True


class MatchedJobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    workplace_type: WorkplaceType
    experience_years_label: str     # e.g. "3+ years"
    match_percentage: int           # 0–100
    is_top_match: bool              # True → shows "Top Match" badge (≥ 90 %)
    skills: List[MatchedSkill]      # includes both matched & unmatched skills
    matched_skill_names: List[str]  # convenience list: only the matched ones
                                    # drives the "Matched on X" chip row

    class Config:
        from_attributes = True


class MatchedJobsResponse(BaseModel):
    total: int                      # total matched jobs for subtitle copy
    jobs: List[MatchedJobResponse]


class ApplyResponse(BaseModel):
    application_id: int
    job_id: int
    status: ApplicationStatus
    applied_date: date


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
    response_model=MatchedJobsResponse,
    summary="List AI-matched jobs ranked by profile match",
    description=(
        "Returns all jobs ranked by match percentage for the authenticated candidate. "
        "Each job includes per-skill match indicators ('Matched on X' chips) and a "
        "'Top Match' flag for jobs scoring ≥ 90 %. "
        "Supports optional filtering by minimum match score and workplace type."
    ),
)
def get_matched_jobs(
    min_match: int = Query(
        0,
        ge=0,
        le=100,
        description="Only return jobs with match_percentage >= this value.",
    ),
    workplace_type: Optional[WorkplaceType] = Query(
        None,
        description="Filter by Remote / Hybrid / Onsite.",
    ),
    page: int = Query(1, ge=1, description="Page number (1-based)."),
    page_size: int = Query(20, ge=1, le=100, description="Results per page."),
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query skeleton:

        from models import Job, JobMatchScore, CandidateSkill

        # Candidate's own skill names (for computing per-skill match)
        candidate_skills = {
            s.skill.name
            for s in db.query(CandidateSkill).filter_by(candidate_id=candidate.id)
        }

        query = (
            db.query(Job, JobMatchScore)
            .join(JobMatchScore, JobMatchScore.job_id == Job.id)
            .filter(
                JobMatchScore.candidate_id == candidate.id,
                JobMatchScore.match_pct >= min_match,
            )
        )

        if workplace_type:
            query = query.filter(Job.workplace_type == workplace_type)

        total = query.count()

        rows = (
            query
            .order_by(JobMatchScore.match_pct.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )

        jobs = []
        for job, score in rows:
            skills = [
                MatchedSkill(name=s.name, matched=s.name in candidate_skills)
                for s in job.skills
            ]
            matched_names = [s.name for s in skills if s.matched]
            jobs.append(
                MatchedJobResponse(
                    id=job.id,
                    title=job.title,
                    company=job.company.name,
                    location=job.location,
                    workplace_type=job.workplace_type,
                    experience_years_label=job.experience_label,
                    match_percentage=score.match_pct,
                    is_top_match=score.match_pct >= 90,
                    skills=skills,
                    matched_skill_names=matched_names,
                )
            )

        return MatchedJobsResponse(total=total, jobs=jobs)
    """
    raise NotImplementedError


@router.get(
    "/{job_id}",
    response_model=MatchedJobResponse,
    summary="Get a single matched job with skill breakdown",
    description=(
        "Returns full match detail for one job — including the per-skill "
        "'Matched on X' indicators and the Top Match flag."
    ),
)
def get_matched_job_detail(
    job_id: int,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """
    Example ORM query:

        from models import Job, JobMatchScore, CandidateSkill

        job = db.query(Job).filter_by(id=job_id).first()
        if not job:
            raise HTTPException(404, "Job not found")

        score = (
            db.query(JobMatchScore)
            .filter_by(job_id=job_id, candidate_id=candidate.id)
            .first()
        )
        if not score:
            raise HTTPException(404, "No match score found for this job")

        candidate_skills = {
            s.skill.name
            for s in db.query(CandidateSkill).filter_by(candidate_id=candidate.id)
        }

        skills = [
            MatchedSkill(name=s.name, matched=s.name in candidate_skills)
            for s in job.skills
        ]
        matched_names = [s.name for s in skills if s.matched]

        return MatchedJobResponse(
            id=job.id,
            title=job.title,
            company=job.company.name,
            location=job.location,
            workplace_type=job.workplace_type,
            experience_years_label=job.experience_label,
            match_percentage=score.match_pct,
            is_top_match=score.match_pct >= 90,
            skills=skills,
            matched_skill_names=matched_names,
        )
    """
    raise NotImplementedError


@router.post(
    "/{job_id}/apply",
    response_model=ApplyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Apply to a matched job",
    description=(
        "Submits an application from the 'View & Apply' button. "
        "Returns 409 if the candidate has already applied to this job."
    ),
)
def apply_to_matched_job(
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