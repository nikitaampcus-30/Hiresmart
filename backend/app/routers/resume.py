from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from typing import List, Optional

router = APIRouter()


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ResumeResponse(BaseModel):
    id: int
    filename: str
    file_url: str               # presigned S3 / GCS URL or local path
    uploaded_date: date
    is_verified: bool           # green tick in UI – set after parsing completes

    class Config:
        from_attributes = True


class ParsedSkill(BaseModel):
    name: str


class ParsedEducation(BaseModel):
    degree: str
    institution: str
    year: int


class ParsedExperience(BaseModel):
    title: str
    company: str
    start_year: int
    end_year: Optional[int] = None   # None = "Present"
    description: str


class ParsedResumeResponse(BaseModel):
    resume_id: int
    skills: List[str]
    education: List[ParsedEducation]
    experience: List[ParsedExperience]
    certifications: List[str]

    class Config:
        from_attributes = True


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

@router.get("/", response_model=Optional[ResumeResponse], summary="Get current resume")
def get_resume(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Resume
    resume = db.query(Resume).filter_by(candidate_id=current_user.id).order_by(
        Resume.uploaded_date.desc()
    ).first()
    return resume   # None is fine – frontend handles empty state
    """
    raise NotImplementedError


@router.post(
    "/upload",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload or replace resume PDF",
)
async def upload_resume(
    file: UploadFile = File(..., description="PDF resume only"),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF files are accepted.",
        )

    contents = await file.read()

    """
    # TODO:
    # 1. Delete old resume from storage
    # 2. Upload `contents` to S3/GCS, get back file_url
    # 3. Upsert Resume row in DB
    # 4. Enqueue async parsing task (Celery / BackgroundTasks)

    from models import Resume
    from datetime import date

    old = db.query(Resume).filter_by(candidate_id=current_user.id).first()
    if old:
        # delete from storage
        db.delete(old)

    resume = Resume(
        candidate_id=current_user.id,
        filename=file.filename,
        file_url=file_url,          # from storage upload
        uploaded_date=date.today(),
        is_verified=False,
    )
    db.add(resume); db.commit(); db.refresh(resume)
    return resume
    """
    raise NotImplementedError


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT, summary="Delete resume")
def delete_resume(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import Resume
    resume = db.query(Resume).filter_by(candidate_id=current_user.id).first()
    if not resume:
        raise HTTPException(404, "No resume found")
    # delete from storage
    db.delete(resume); db.commit()
    """
    raise NotImplementedError


@router.get(
    "/parsed",
    response_model=ParsedResumeResponse,
    summary="Get parsed resume data (skills, education, experience)",
)
def get_parsed_resume(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from models import ParsedResume
    parsed = db.query(ParsedResume).filter_by(candidate_id=current_user.id).first()
    if not parsed:
        raise HTTPException(404, "No parsed resume found. Upload a resume first.")
    return parsed
    """
    raise NotImplementedError


@router.get(
    "/download",
    summary="Download raw resume PDF",
    response_class=FileResponse,
)
def download_resume(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO: redirect to presigned URL or stream file bytes
    from models import Resume
    resume = db.query(Resume).filter_by(candidate_id=current_user.id).first()
    if not resume:
        raise HTTPException(404, "No resume found")
    return FileResponse(resume.local_path, filename=resume.filename, media_type="application/pdf")
    """
    raise NotImplementedError