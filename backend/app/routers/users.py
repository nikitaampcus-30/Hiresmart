from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

router = APIRouter()


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str]
    location: Optional[str]
    bio: Optional[str]
    profile_strength: int       # 0-100  shown on dashboard KPI card
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdateRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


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

@router.get("/me", response_model=UserResponse, summary="Get current user profile")
def get_me(current_user=Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse, summary="Update current user profile")
def update_me(
    payload: UserUpdateRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    current_user.full_name = payload.full_name
    current_user.email     = payload.email
    current_user.phone     = payload.phone
    current_user.location  = payload.location
    current_user.bio       = payload.bio
    db.commit(); db.refresh(current_user)
    return current_user
    """
    raise NotImplementedError


@router.put(
    "/me/password",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Change password",
)
def change_password(
    payload: ChangePasswordRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    from app.routers.auth import verify_password, hash_password

    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(400, "Current password is incorrect")

    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    """
    raise NotImplementedError


@router.delete(
    "/me",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete account",
)
def delete_account(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    # TODO:
    db.delete(current_user)
    db.commit()
    """
    raise NotImplementedError