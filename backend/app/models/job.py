from sqlalchemy import Column, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"
    __table_args__ = {"extend_existing": True}

    id = Column(UUID(as_uuid=True), primary_key=True)
    recruiter_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=False)
    company = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    min_experience = Column(Integer, nullable=False, default=0)
    skills = Column(String(255), nullable=True, default="")  # comma-separated skill names
    location = Column(String(255), nullable=False)
    job_type = Column(String(50), nullable=False)
    status = Column(String(50), nullable=False)
    applicants_count = Column(Integer, nullable=False, default=0)
    created_at = Column(String(50), nullable=False)

    recruiter = relationship("User", backref="jobs")
    applicants = relationship("Applicant", back_populates="job", cascade="all, delete-orphan")