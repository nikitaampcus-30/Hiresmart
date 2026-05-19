from datetime import datetime, timedelta
from typing import Any, Optional

from jose import JWTError, jwt
import bcrypt

from app.core.config import settings


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    try:
        return bcrypt.checkpw(
            _truncate_password(plain_password).encode("utf-8"),
            hashed_password.encode("utf-8"),
        )
    except ValueError:
        return False


def get_password_hash(password: str) -> str:
    password_bytes = _truncate_password(password).encode("utf-8")
    hashed = bcrypt.hashpw(password_bytes, bcrypt.gensalt())
    return hashed.decode("utf-8")


def _truncate_password(password: str) -> str:
    """Ensure the password is at most 72 bytes when encoded as UTF-8.

    Bcrypt has a 72-byte input limit; truncate deterministically to avoid
    ValueError from the underlying library. Truncation is applied to the
    UTF-8 encoded bytes and then decoded back, ignoring partial characters.
    """
    if not isinstance(password, str):
        password = str(password)
    b = password.encode("utf-8")
    if len(b) <= 72:
        return password
    truncated = b[:72]
    return truncated.decode("utf-8", errors="ignore")


def create_access_token(data: dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def decode_access_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        return payload
    except JWTError as exc:
        raise ValueError("Invalid token") from exc
