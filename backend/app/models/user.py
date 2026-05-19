from datetime import datetime
from uuid import uuid4

from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import synonym

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    name = Column(String(255), nullable=False)
    full_name = synonym("name")
    email = Column(String(255), nullable=False, unique=True, index=True)
    password_hash = Column(Text, nullable=True)
    role = Column(String(50), nullable=False)
    avatar = Column(String(1024), nullable=True)
    phone = Column(String(50), nullable=True)
    location = Column(String(255), nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
