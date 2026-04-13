# ============================================================
# HireSmart — Recruiter Dashboard Service
# File: services/recruiterDashboardService.py
# ============================================================

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.recruiterdashboard import Recruiter, Job, Applicant
from app.schemas.recruiterdashboard import (
    DashboardResponse,
    DashboardStats,
    RecentJobItem,
    RecentApplicantItem,
)


def get_dashboard_data(db: Session, recruiter: Recruiter) -> DashboardResponse:
    """
    Single function that assembles every piece of data shown on the dashboard:
      - Stat cards (4 counts)
      - Recent Jobs panel (latest 4)
      - Recent Applicants panel (latest 5)
    """

    # ── Stat cards ──────────────────────────────────────────
    total_jobs = (
        db.query(func.count(Job.id))
        .filter(Job.recruiter_id == recruiter.id)
        .scalar()
    )

    active_jobs = (
        db.query(func.count(Job.id))
        .filter(Job.recruiter_id == recruiter.id, Job.status == "active")
        .scalar()
    )

    # Total applicants across ALL jobs owned by this recruiter
    total_applicants = (
        db.query(func.count(Applicant.id))
        .join(Job, Applicant.job_id == Job.id)
        .filter(Job.recruiter_id == recruiter.id)
        .scalar()
    )

    # Shortlisted count → drives the "Shortlisted  2" stat card
    shortlisted_count = (
        db.query(func.count(Applicant.id))
        .join(Job, Applicant.job_id == Job.id)
        .filter(Job.recruiter_id == recruiter.id, Applicant.shortlisted == True)
        .scalar()
    )

    stats = DashboardStats(
        total_jobs=total_jobs,
        active_jobs=active_jobs,
        total_applicants=total_applicants,
        shortlisted=shortlisted_count,
    )

    # ── Recent Jobs (latest 4) ───────────────────────────────
    jobs_rows = (
        db.query(
            Job.id,
            Job.title,
            Job.location,
            Job.status,
            func.count(Applicant.id).label("applicant_count"),
        )
        .outerjoin(Applicant, Applicant.job_id == Job.id)
        .filter(Job.recruiter_id == recruiter.id)
        .group_by(Job.id)
        .order_by(Job.created_at.desc())
        .limit(4)
        .all()
    )

    recent_jobs = [
        RecentJobItem(
            id=row.id,
            title=row.title,
            location=row.location,
            applicant_count=row.applicant_count,
            status=row.status,
        )
        for row in jobs_rows
    ]

    # ── Recent Applicants (latest 5) ────────────────────────
    applicant_rows = (
        db.query(Applicant, Job.title.label("job_title"))
        .join(Job, Applicant.job_id == Job.id)
        .filter(Job.recruiter_id == recruiter.id)
        .order_by(Applicant.applied_at.desc())
        .limit(5)
        .all()
    )

    recent_applicants = [
        RecentApplicantItem(
            id=app.id,
            name=app.name,
            job_title=job_title,
            match_score=app.match_score,
            status=app.status,
            shortlisted=app.shortlisted,
        )
        for app, job_title in applicant_rows
    ]

    # ── Assemble response ────────────────────────────────────
    return DashboardResponse(
        recruiter_name=recruiter.name.split()[0],   # "Sarah Chen" → "Sarah"
        stats=stats,
        recent_jobs=recent_jobs,
        recent_applicants=recent_applicants,
    )