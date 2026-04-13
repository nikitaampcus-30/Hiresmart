"""
Create Job Service for HireSmart backend.
Handles job creation logic for the recruiter job posting flow.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.job import Job
from app.schemas.job import JobCreate


def create_job(db: Session, recruiter_id: str, payload: JobCreate) -> Job:
    """
    Creates and persists a new Job row using the existing Job model.

    Field mapping from the Create Job form → Job model:
      title            ← "Job Title *"
      description      ← "Description *"
      required_skills  ← skills chips  (stored via JobCreate schema)
      min_experience   ← "Minimum Experience (years)"
      location         ← "Location"
      job_type         ← Remote | Hybrid | Onsite toggle

    Defaults set here (not on the form):
      company          ← pulled from recruiter profile (placeholder for now)
      status           ← "draft"
      applicants_count ← 0
      created_at       ← UTC now
    """
    job = Job(
        id               = uuid.uuid4(),
        recruiter_id     = uuid.UUID(recruiter_id) if isinstance(recruiter_id, str) else recruiter_id,
        company          = "",               # populate from recruiter.company if available
        title            = payload.title,
        description      = payload.description,
        min_experience   = payload.min_experience,
        location         = payload.location,
        job_type         = payload.job_type,
        status           = payload.status if hasattr(payload, 'status') and payload.status else "draft",
        applicants_count = 0,
        created_at       = datetime.now(timezone.utc).isoformat(),
    )

    db.add(job)
    db.commit()
    db.refresh(job)
    return job
