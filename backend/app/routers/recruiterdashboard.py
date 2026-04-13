# ============================================================
# HireSmart — Recruiter Dashboard Router
# File: router/recruiterDashboard.py
# Framework: FastAPI
# ============================================================

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.middleware.auth import get_current_recruiter
from app.models.recruiterdashboard import Recruiter
from app.schemas.recruiterdashboard import DashboardResponse
from app.services.recruiterdashboard import get_dashboard_data

router = APIRouter(
    prefix="/api/v1/dashboard",
    tags=["Recruiter Dashboard"],
)


# ─────────────────────────────────────────────
# GET /api/v1/dashboard
# Powers the full dashboard page:
#   - Welcome header (recruiter name)
#   - Stat cards: Total Jobs, Active Jobs, Total Applicants, Shortlisted
#   - Quick action buttons: Create Job, Manage Jobs, View Applicants
#   - Recent Jobs panel (up to 4 rows)
#   - Recent Applicants panel (up to 5 rows with status badges)
# ─────────────────────────────────────────────

@router.get(
    "",
    response_model=DashboardResponse,
    summary="Get recruiter dashboard",
    description=(
        "Returns everything needed to render the dashboard in a single call: "
        "recruiter name, four stat cards, recent jobs list, and recent applicants list."
    ),
)
def get_dashboard(
    db: Session = Depends(get_db),
    current_recruiter: Recruiter = Depends(get_current_recruiter),
):
    return get_dashboard_data(db=db, recruiter=current_recruiter)