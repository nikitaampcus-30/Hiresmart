from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel, EmailStr

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/resume-profile", tags=["Resume & Profile"])


# ---------------------------------------------------------------------------
# Response / Request Schemas
# ---------------------------------------------------------------------------

# ── Resume ──────────────────────────────────────────────────────────────────

class ResumeFileResponse(BaseModel):
    id: int
    filename: str
    uploaded_date: date
    is_verified: bool          # green tick shown in UI

    class Config:
        from_attributes = True


class EducationItem(BaseModel):
    degree: str                # e.g. "B.S. Computer Science"
    institution: str           # e.g. "UC Berkeley"
    year: int                  # graduation year

    class Config:
        from_attributes = True


class ExperienceItem(BaseModel):
    title: str                 # e.g. "Software Engineer"
    company: str               # e.g. "TechStartup Inc."
    start_year: int
    end_year: Optional[int] = None   # None = "Present"
    description: str

    class Config:
        from_attributes = True


class ParsedResumeSummaryResponse(BaseModel):
    skills: List[str]
    education: List[EducationItem]
    experience: List[ExperienceItem]
    certifications: List[str]  # e.g. ["AWS Certified Developer", ...]

    class Config:
        from_attributes = True


class ResumePageResponse(BaseModel):
    file: Optional[ResumeFileResponse]
    parsed_summary: Optional[ParsedResumeSummaryResponse]


# ── Profile Details ──────────────────────────────────────────────────────────

class ProfileDetailsResponse(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    location: str
    bio: str

    class Config:
        from_attributes = True


class ProfileUpdateRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    location: str
    bio: str


# ── Combined page ────────────────────────────────────────────────────────────

class ResumeProfilePageResponse(BaseModel):
    resume: ResumePageResponse
    profile: ProfileDetailsResponse


# ---------------------------------------------------------------------------
# Dependency stubs  (replace with real implementations)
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

# ── Full page load ───────────────────────────────────────────────────────────

@router.get(
    "/",
    response_model=ResumeProfilePageResponse,
    summary="Resume & Profile page – full load",
    description=(
        "Single endpoint that returns everything needed to render the "
        "Resume & Profile page: current resume file info, parsed resume "
        "summary (skills, education, experience, certifications), and "
        "the candidate's editable profile details."
    ),
)
def get_resume_profile_page(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    resume_file = _get_resume_file(candidate.id, db)
    parsed_summary = _get_parsed_resume_summary(candidate.id, db) if resume_file else None
    profile = _get_profile_details(candidate.id, db)

    return ResumeProfilePageResponse(
        resume=ResumePageResponse(file=resume_file, parsed_summary=parsed_summary),
        profile=profile,
    )


# ── Resume file operations ───────────────────────────────────────────────────

@router.get(
    "/resume",
    response_model=ResumePageResponse,
    summary="Get current resume + parsed summary",
)
def get_resume(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    resume_file = _get_resume_file(candidate.id, db)
    parsed_summary = _get_parsed_resume_summary(candidate.id, db) if resume_file else None
    return ResumePageResponse(file=resume_file, parsed_summary=parsed_summary)


@router.post(
    "/resume/upload",
    response_model=ResumePageResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload or replace resume (PDF)",
    description=(
        "Accepts a PDF file. Saves it, triggers async parsing to extract "
        "skills, education, experience, and certifications, then returns "
        "the new file metadata and parsed summary."
    ),
)
async def upload_resume(
    file: UploadFile = File(..., description="PDF resume file"),
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF files are accepted.",
        )

    contents = await file.read()

    # TODO:
    #   1. Delete existing resume file from storage (if any)
    #   2. Save `contents` to object storage (S3 / GCS / local)
    #   3. Create / update ResumeFile DB record
    #   4. Trigger async resume parsing task (Celery / BackgroundTasks)
    #   5. Return updated ResumePageResponse

    raise NotImplementedError


@router.delete(
    "/resume",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete current resume",
    description="Removes the uploaded PDF and all parsed data for the candidate.",
)
def delete_resume(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    # TODO:
    #   1. Delete file from object storage
    #   2. Delete ResumeFile DB record + parsed summary rows
    raise NotImplementedError


# ── Parsed resume summary (read-only) ────────────────────────────────────────

@router.get(
    "/resume/parsed-summary",
    response_model=ParsedResumeSummaryResponse,
    summary="Get parsed resume summary",
    description=(
        "Returns the structured data extracted from the uploaded resume: "
        "skills, education history, work experience, and certifications."
    ),
)
def get_parsed_resume_summary(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    summary = _get_parsed_resume_summary(candidate.id, db)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No parsed resume found. Please upload a resume first.",
        )
    return summary


# ── Profile details ───────────────────────────────────────────────────────────

@router.get(
    "/profile",
    response_model=ProfileDetailsResponse,
    summary="Get candidate profile details",
    description="Returns Full Name, Email, Phone, Location, and Bio.",
)
def get_profile(
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    return _get_profile_details(candidate.id, db)


@router.put(
    "/profile",
    response_model=ProfileDetailsResponse,
    summary="Save / update candidate profile details",
    description=(
        "Updates Full Name, Email, Phone, Location, and Bio. "
        "Corresponds to the 'Save Profile' button in the UI."
    ),
)
def save_profile(
    payload: ProfileUpdateRequest,
    candidate=Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    # TODO:
    #   profile = db.query(CandidateProfile).filter_by(id=candidate.id).first()
    #   if not profile:
    #       raise HTTPException(404, "Profile not found")
    #   profile.full_name = payload.full_name
    #   profile.email     = payload.email
    #   profile.phone     = payload.phone
    #   profile.location  = payload.location
    #   profile.bio       = payload.bio
    #   db.commit()
    #   db.refresh(profile)
    #   return profile
    raise NotImplementedError


# ---------------------------------------------------------------------------
# Private helpers  (replace bodies with real ORM queries)
# ---------------------------------------------------------------------------

def _get_resume_file(candidate_id: int, db: Session) -> Optional[ResumeFileResponse]:
    """
    Example ORM query:

        from models import ResumeFile

        row = (
            db.query(ResumeFile)
            .filter_by(candidate_id=candidate_id)
            .order_by(ResumeFile.uploaded_date.desc())
            .first()
        )
        if not row:
            return None
        return ResumeFileResponse(
            id=row.id,
            filename=row.filename,
            uploaded_date=row.uploaded_date,
            is_verified=row.is_verified,
        )
    """
    raise NotImplementedError


def _get_parsed_resume_summary(
    candidate_id: int, db: Session
) -> Optional[ParsedResumeSummaryResponse]:
    """
    Example ORM query:

        from models import ParsedResume, Education, Experience, Certification, Skill

        parsed = db.query(ParsedResume).filter_by(candidate_id=candidate_id).first()
        if not parsed:
            return None

        return ParsedResumeSummaryResponse(
            skills=[s.name for s in parsed.skills],
            education=[
                EducationItem(degree=e.degree, institution=e.institution, year=e.year)
                for e in parsed.education
            ],
            experience=[
                ExperienceItem(
                    title=ex.title,
                    company=ex.company,
                    start_year=ex.start_year,
                    end_year=ex.end_year,
                    description=ex.description,
                )
                for ex in parsed.experience
            ],
            certifications=[c.name for c in parsed.certifications],
        )
    """
    raise NotImplementedError


def _get_profile_details(candidate_id: int, db: Session) -> ProfileDetailsResponse:
    """
    Example ORM query:

        from models import CandidateProfile

        profile = db.query(CandidateProfile).filter_by(id=candidate_id).first()
        if not profile:
            raise HTTPException(status_code=404, detail="Profile not found")

        return ProfileDetailsResponse(
            full_name=profile.full_name,
            email=profile.email,
            phone=profile.phone,
            location=profile.location,
            bio=profile.bio,
        )
    """
    raise NotImplementedError