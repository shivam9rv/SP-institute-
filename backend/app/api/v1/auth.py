from datetime import UTC, datetime, timedelta
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.deps import get_current_user, role_codes
from app.core.errors import envelope
from app.core.security import create_access_token, hash_token, new_refresh_token, verify_password
from app.db.session import get_db
from app.models.academic import StudentProfile
from app.models.identity import RefreshSession, User, UserRole

router = APIRouter(prefix="/auth", tags=["auth"])


class StudentLogin(BaseModel):
    identifier: str = Field(min_length=3)
    password: str = Field(min_length=6)


class StaffLogin(BaseModel):
    email: str
    password: str = Field(min_length=6)


def _issue_session(db: Session, user: User, portal: str) -> dict:
    roles = role_codes(user)
    session_id = uuid4()
    refresh = new_refresh_token()
    settings = get_settings()
    db.add(
        RefreshSession(
            id=session_id,
            user_id=user.id,
            token_hash=hash_token(refresh),
            portal=portal,
            expires_at=datetime.now(UTC) + timedelta(days=settings.jwt_refresh_days),
        )
    )
    user.last_login_at = datetime.now(UTC)
    user.failed_login_count = 0
    db.commit()
    student = db.scalar(select(StudentProfile).where(StudentProfile.user_id == user.id))
    return {
        "access_token": create_access_token(user_id=str(user.id), roles=roles, portal=portal, session_id=str(session_id)),
        "token_type": "bearer",
        "expires_in": settings.jwt_access_minutes * 60,
        "user": {
            "id": str(user.id),
            "full_name": user.full_name,
            "email": user.email,
            "roles": roles,
            "portal": portal,
            "student_id": student.student_id if student else None,
            "is_demo": user.is_demo,
        },
    }


def _load_user(db: Session, *filters) -> User | None:
    return db.scalar(select(User).options(selectinload(User.roles).selectinload(UserRole.role)).where(*filters))


@router.post("/student/login")
def student_login(payload: StudentLogin, db: Session = Depends(get_db)):
    ident = payload.identifier.strip()
    student = db.scalar(select(StudentProfile).where(StudentProfile.student_id == ident))
    user = None
    if student:
        user = _load_user(db, User.id == student.user_id)
    if user is None:
        user = _load_user(db, User.email == ident.lower())
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if "student" not in role_codes(user):
        raise HTTPException(status_code=403, detail="Student portal access required")
    if user.status != "active":
        raise HTTPException(status_code=403, detail="Account is not active")
    return envelope(_issue_session(db, user, "student"))


@router.post("/staff/login")
def staff_login(payload: StaffLogin, db: Session = Depends(get_db)):
    user = _load_user(db, User.email == payload.email.strip().lower())
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    roles = role_codes(user)
    if "student" in roles and len(roles) == 1:
        raise HTTPException(status_code=403, detail="Staff portal access required")
    if user.status != "active":
        raise HTTPException(status_code=403, detail="Account is not active")
    return envelope(_issue_session(db, user, "staff"))


@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    student = db.scalar(select(StudentProfile).where(StudentProfile.user_id == user.id))
    return envelope(
        {
            "id": str(user.id),
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "roles": role_codes(user),
            "student_id": student.student_id if student else None,
            "is_demo": user.is_demo,
        }
    )
