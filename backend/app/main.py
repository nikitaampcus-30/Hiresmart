from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRouter
from contextlib import asynccontextmanager
from app.core.database import engine, Base

# Patch FastAPI v0.135.3 compatibility: APIRouter uses ``routes`` instead of ``router``
# in this installed version, while include_router expects ``router``.
if not hasattr(APIRouter, "router"):
    APIRouter.router = property(lambda self: self.routes)

from app.core.config import settings

# ── existing routers ────────────────────────────────────────────────────────
from app.routers import auth, users
from app.routers.applicant import router as applicant_router
from app.routers.createJob import router as create_job_router
from app.routers.recruiterdashboard import router as recruiter_dashboard_router

# ── new feature routers (generated from UI screens) ─────────────────────────
from app.routers import (
    CandidateDashboard,   # routes/candidateDashboard.py
    resumesProfile,        # routes/resumeProfile.py
    BrowseJobs,           # routes/browseJobs.py
    MatchedJobs,          # routes/matchedJobs.py
    MyApplications, 
    recruiterdashboard     # routes/myApplications.py
)

from app.routers import ai_match


# ---------------------------------------------------------------------------
# Lifespan  (replaces deprecated @app.on_event)
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── startup ──────────────────────────────────────────────────────────────
    print(f"Starting HireSmart backend — DB: {settings.database_url}")

    # IMPORT ALL MODELS
    from app.models.user import User
    from app.models.job import Job
    from app.models.application import Application
    from app.models.resume import Resume
    from app.models.recruiterdashboard import Recruiter, Applicant

    # CREATE TABLES
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    print("Database tables created.")

    yield

    # ── shutdown ─────────────────────────────────────────────────────────────
    print("Shutting down HireSmart backend.")


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------

app = FastAPI(
    title="HireSmart API",
    description="Backend API for the HireSmart AI-powered job-matching platform.",
    version="1.0.0",
    lifespan=lifespan,
)


# ---------------------------------------------------------------------------
# CORS  (tighten allowed_origins for production)
# ---------------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=getattr(settings, "allowed_origins", ["*"]),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------

# ── auth & user management ───────────────────────────────────────────────────
app.include_router(auth.router,         prefix="/auth",         tags=["Auth"])
app.include_router(users.router,        prefix="/users",        tags=["Users"])

# ── resume file (raw upload/download – existing) ─────────────────────────────
app.include_router(resumesProfile.router,      prefix="/resumes",      tags=["Resumes"])

# ── job catalogue (existing) ─────────────────────────────────────────────────
app.include_router(BrowseJobs.router,         prefix="/jobs",         tags=["Jobs"])

# ── applications (existing) ──────────────────────────────────────────────────
app.include_router(MyApplications.router, prefix="/applications", tags=["Applications"])

app.include_router(
    recruiter_dashboard_router,
    prefix="/recruiter-dashboard",
    tags=["Recruiter Dashboard"],
)

# ── candidate dashboard  (new) ───────────────────────────────────────────────
app.include_router(
    CandidateDashboard.router,
    prefix="/dashboard",
    tags=["Candidate Dashboard"],
)

# ── recruiter dashboard  (new) ───────────────────────────────────────────────
# included above with explicit prefix and tags

# ── resume & profile page  (new) ─────────────────────────────────────────────
app.include_router(
    resumesProfile.router,
    prefix="/resume-profile",
    tags=["Resume & Profile"],
)

# ── browse jobs page  (new – AI match scores + search) ───────────────────────
app.include_router(
    BrowseJobs.router,
    prefix="/browse-jobs",
    tags=["Browse Jobs"],
)

# ── matched jobs page  (new – per-skill match breakdown) ─────────────────────
app.include_router(
    MatchedJobs.router,
    prefix="/matched-jobs",
    tags=["Matched Jobs"],
)

# ── my applications page  (new – status tabs + counts) ───────────────────────
app.include_router(
    MyApplications.router,
    prefix="/my-applications",
    tags=["My Applications"],
)

# ── AI match endpoint for Groq-powered job/candidate scoring ----------------
app.include_router(
    ai_match.router,
    prefix="/ai",
    tags=["AI"],
)

# ── applicant router (recruiter applicant management) ───────────────────────
app.include_router(
    applicant_router,
    prefix="/applicants",
    tags=["Applicants"],
)

# ── create job router (recruiter job creation) ───────────────────────────---
app.include_router(
    create_job_router,
    prefix="/jobs",
    tags=["Jobs"],
)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/", tags=["Health"], summary="Health check")
async def health_check():
    return {"status": "ok", "service": "hiresmart-backend", "version": "1.0.0"}