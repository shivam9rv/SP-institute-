from uuid import UUID

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.academic import StudentProfile
from app.models.identity import User, UserRole

bearer = HTTPBearer(auto_error=False)


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if creds is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        payload = decode_access_token(creds.credentials)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc
    user = db.scalar(
        select(User)
        .options(selectinload(User.roles).selectinload(UserRole.role))
        .where(User.id == UUID(payload["sub"]), User.deleted_at.is_(None))
    )
    if not user or user.status != "active":
        raise HTTPException(status_code=401, detail="Authentication required")
    return user


def role_codes(user: User) -> list[str]:
    return [link.role.code for link in user.roles]


def require_student(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> StudentProfile:
    if "student" not in role_codes(user):
        raise HTTPException(status_code=403, detail="Student access required")
    profile = db.scalar(
        select(StudentProfile)
        .options(selectinload(StudentProfile.programme), selectinload(StudentProfile.department))
        .where(StudentProfile.user_id == user.id, StudentProfile.deleted_at.is_(None))
    )
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return profile
