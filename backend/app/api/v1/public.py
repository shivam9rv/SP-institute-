from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.errors import envelope
from app.db.session import get_db
from app.services.public import get_announcements, get_home, get_navigation, get_public_settings

router = APIRouter(prefix="/public", tags=["public"])


@router.get("/settings")
def public_settings(db: Session = Depends(get_db)):
    return envelope(get_public_settings(db))


@router.get("/navigation")
def public_navigation(db: Session = Depends(get_db)):
    return envelope(get_navigation(db))


@router.get("/announcements")
def public_announcements(placement: str | None = Query(default=None), db: Session = Depends(get_db)):
    return envelope(get_announcements(db, placement))


@router.get("/home")
def public_home(db: Session = Depends(get_db)):
    return envelope(get_home(db))
