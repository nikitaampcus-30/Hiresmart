# ============================================================
# HireSmart — Recruiter Dashboard Schemas
# File: schemas/recruiterDashboard.py
# Library: Pydantic v2
# ============================================================

from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


# ─────────────────────────────────────────────
# Stat cards
# ─────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_jobs:        int    # "Total Jobs"      card  → 6
    active_jobs:       int    # "Active Jobs"     card  → 4
    total_applicants:  int    # "Total Applicants"card  → 8
    shortlisted:       int    # "Shortlisted"     card  → 2


# ─────────────────────────────────────────────
# Recent Jobs panel  (up to 4 rows)
# ─────────────────────────────────────────────

class RecentJobItem(BaseModel):
    id:               int
    title:            str            # "Senior Backend Engineer"
    location:         str            # "San Francisco, CA"
    applicant_count:  int            # "24 applicants"
    status:           str            # "active" | "closed" | "draft"

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Recent Applicants panel  (up to 5 rows)
# ─────────────────────────────────────────────

class RecentApplicantItem(BaseModel):
    id:          int
    name:        str             # "Alex Johnson"
    job_title:   str             # "Senior Backend Engineer"
    match_score: Optional[float] # 92.0  → displayed as "92% match"
    status:      str             # "applied" | "shortlisted" | "selected" | "rejected"
    shortlisted: bool

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Full dashboard response
# Single payload for GET /api/v1/dashboard
# ─────────────────────────────────────────────

class DashboardResponse(BaseModel):
    recruiter_name:     str                      # "Sarah"  → "Welcome back, Sarah 👋"
    stats:              DashboardStats
    recent_jobs:        List[RecentJobItem]       # max 4
    recent_applicants:  List[RecentApplicantItem] # max 5