# ============================================================
# HireSmart — Recruiter Dashboard Models
# File: models/recruiterDashboard.py
# ORM: SQLAlchemy
# ============================================================

from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


# ─────────────────────────────────────────────
# Recruiter
# Powers: "Welcome back, Sarah" header
#         top-right avatar (name + initial)
# ─────────────────────────────────────────────

class Recruiter(Base):
    __tablename__ = "recruiters"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)           # "Sarah Chen"
    email      = Column(String, unique=True, nullable=False)
    password   = Column(String, nullable=False)           # hashed
    avatar_url = Column(String, nullable=True)            # top-right avatar image
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    jobs       = relationship("Job", back_populates="recruiter", cascade="all, delete-orphan")


# ─────────────────────────────────────────────
# Job
# Powers: - "Total Jobs" stat card  (COUNT all)
#         - "Active Jobs" stat card (COUNT where status='active')
#         - Recent Jobs panel       (latest 4, title + location + applicant_count + status badge)
# ─────────────────────────────────────────────

class Job(Base):
    __tablename__ = "jobs"

    id           = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), nullable=False)
    title        = Column(String, nullable=False)         # "Senior Backend Engineer"
    location     = Column(String, nullable=False)         # "San Francisco, CA" | "Remote"
    type         = Column(String, nullable=True)          # "full-time" | "contract" | "remote"
    description  = Column(String, nullable=True)
    requirements = Column(String, nullable=True)
    status       = Column(String, default="draft")        # "active" | "closed" | "draft"
    created_at   = Column(DateTime, default=datetime.utcnow)
    updated_at   = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    recruiter    = relationship("Recruiter", back_populates="jobs")
    applicants   = relationship("Applicant", back_populates="job", cascade="all, delete-orphan")


# ─────────────────────────────────────────────
# Applicant
# Powers: - "Total Applicants" stat card (COUNT all)
#         - "Shortlisted" stat card       (COUNT where shortlisted=True)
#         - Recent Applicants panel       (latest 5, name + job title + match% + status badge)
#
# Status badge colours visible in the UI:
#   shortlisted → amber/orange
#   applied     → blue
#   rejected    → red
#   selected    → green
# ─────────────────────────────────────────────

class Applicant(Base):
    __tablename__ = "applicants"

    id          = Column(Integer, primary_key=True, index=True)
    job_id      = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    name        = Column(String, nullable=False)          # "Alex Johnson"
    email       = Column(String, nullable=False)
    resume_url  = Column(String, nullable=True)
    match_score = Column(Float, nullable=True)            # 0–100  e.g. 92 → "92% match"
    status      = Column(String, default="applied")       # "applied" | "shortlisted" | "selected" | "rejected"
    shortlisted = Column(Boolean, default=False)          # drives the "Shortlisted" stat card
    applied_at  = Column(DateTime, default=datetime.utcnow)
    updated_at  = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    job         = relationship("Job", back_populates="applicants")