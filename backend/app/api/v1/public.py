from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.errors import envelope
from app.db.session import get_db
from app.models.academic import ContactEnquiry, Course, Department, Event, NewsArticle, Programme
from app.models.cms import WebsitePage
from app.services.chat import answer_question
from app.services.public import get_announcements, get_home, get_navigation, get_public_settings

router = APIRouter(prefix="/public", tags=["public"])


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=500)


class ContactIn(BaseModel):
    kind: str = "general"
    full_name: str = Field(min_length=2)
    email: EmailStr
    phone: str | None = None
    message: str = Field(min_length=8)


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


@router.get("/pages/{slug:path}")
def public_page(slug: str, db: Session = Depends(get_db)):
    page = db.scalar(
        select(WebsitePage)
        .options(selectinload(WebsitePage.sections))
        .where(WebsitePage.slug == slug, WebsitePage.status == "published", WebsitePage.deleted_at.is_(None))
    )
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    return envelope(
        {
            "slug": page.slug,
            "title": page.title,
            "is_placeholder": page.is_placeholder,
            "seo_title": page.seo_title,
            "seo_description": page.seo_description,
            "sections": [
                {"key": section.key, "heading": section.heading, "body": section.body} for section in page.sections
            ],
        }
    )


@router.get("/programmes")
def public_programmes(
    level: str | None = None,
    department: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
):
    stmt = select(Programme).options(selectinload(Programme.department)).where(
        Programme.status == "published", Programme.deleted_at.is_(None)
    )
    if level:
        stmt = stmt.where(Programme.level == level)
    if q:
        stmt = stmt.where(Programme.name.ilike(f"%{q}%"))
    rows = db.scalars(stmt.order_by(Programme.name)).all()
    if department:
        rows = [row for row in rows if row.department.slug == department]
    return envelope(
        [
            {
                "slug": row.slug,
                "name": row.name,
                "level": row.level,
                "duration_months": row.duration_months,
                "study_mode": row.study_mode,
                "department": row.department.name,
                "is_demo": row.is_demo,
            }
            for row in rows
        ]
    )


@router.get("/programmes/{slug}")
def public_programme(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(
        select(Programme).options(selectinload(Programme.department)).where(Programme.slug == slug, Programme.deleted_at.is_(None))
    )
    if not row:
        raise HTTPException(status_code=404, detail="Programme not found")
    return envelope(
        {
            "slug": row.slug,
            "name": row.name,
            "overview": row.overview,
            "level": row.level,
            "duration_months": row.duration_months,
            "study_mode": row.study_mode,
            "eligibility_summary": row.eligibility_summary,
            "department": row.department.name,
            "is_demo": row.is_demo,
        }
    )


@router.get("/courses")
def public_courses(
    level: str | None = None,
    department: str | None = None,
    study_mode: str | None = None,
    category: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
):
    stmt = select(Course).options(selectinload(Course.department)).where(Course.status == "published", Course.deleted_at.is_(None))
    if level:
        stmt = stmt.where(Course.level == level)
    if study_mode:
        stmt = stmt.where(Course.study_mode == study_mode)
    if category:
        stmt = stmt.where(Course.category == category)
    if q:
        stmt = stmt.where(or_(Course.name.ilike(f"%{q}%"), Course.code.ilike(f"%{q}%")))
    rows = db.scalars(stmt.order_by(Course.name)).all()
    if department:
        rows = [row for row in rows if row.department.slug == department]
    return envelope(
        [
            {
                "slug": row.slug,
                "name": row.name,
                "code": row.code,
                "level": row.level,
                "study_mode": row.study_mode,
                "department": row.department.name,
                "category": row.category,
                "is_demo": row.is_demo,
            }
            for row in rows
        ]
    )


@router.get("/courses/{slug}")
def public_course(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(
        select(Course)
        .options(selectinload(Course.department), selectinload(Course.modules))
        .where(Course.slug == slug, Course.deleted_at.is_(None))
    )
    if not row:
        raise HTTPException(status_code=404, detail="Course not found")
    return envelope(
        {
            "slug": row.slug,
            "name": row.name,
            "code": row.code,
            "overview": row.overview,
            "level": row.level,
            "study_mode": row.study_mode,
            "eligibility_summary": row.eligibility_summary,
            "department": row.department.name,
            "is_demo": row.is_demo,
            "modules": [{"title": module.title, "summary": module.summary} for module in row.modules],
        }
    )


@router.get("/departments")
def public_departments(db: Session = Depends(get_db)):
    rows = db.scalars(select(Department).where(Department.deleted_at.is_(None)).order_by(Department.name)).all()
    return envelope([{"slug": row.slug, "name": row.name, "summary": row.summary, "is_demo": row.is_demo} for row in rows])


@router.get("/news")
def public_news(q: str | None = None, db: Session = Depends(get_db)):
    stmt = select(NewsArticle).where(NewsArticle.status == "published", NewsArticle.deleted_at.is_(None))
    if q:
        stmt = stmt.where(NewsArticle.title.ilike(f"%{q}%"))
    rows = db.scalars(stmt.order_by(NewsArticle.published_at.desc())).all()
    return envelope(
        [{"slug": row.slug, "title": row.title, "excerpt": row.excerpt, "is_demo": row.is_demo} for row in rows]
    )


@router.get("/news/{slug}")
def public_news_detail(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(select(NewsArticle).where(NewsArticle.slug == slug, NewsArticle.deleted_at.is_(None)))
    if not row:
        raise HTTPException(status_code=404, detail="News article not found")
    return envelope({"slug": row.slug, "title": row.title, "body": row.body, "is_demo": row.is_demo})


@router.get("/events")
def public_events(when: str | None = None, db: Session = Depends(get_db)):
    now = datetime.now(UTC)
    stmt = select(Event).where(Event.status == "published", Event.deleted_at.is_(None))
    if when == "upcoming":
        stmt = stmt.where(Event.starts_at >= now)
    elif when == "past":
        stmt = stmt.where(Event.starts_at < now)
    rows = db.scalars(stmt.order_by(Event.starts_at)).all()
    return envelope(
        [
            {
                "slug": row.slug,
                "title": row.title,
                "summary": row.summary,
                "venue": row.venue,
                "starts_at": row.starts_at.isoformat(),
                "is_demo": row.is_demo,
            }
            for row in rows
        ]
    )


@router.get("/events/{slug}")
def public_event_detail(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(select(Event).where(Event.slug == slug, Event.deleted_at.is_(None)))
    if not row:
        raise HTTPException(status_code=404, detail="Event not found")
    return envelope(
        {
            "slug": row.slug,
            "title": row.title,
            "body": row.body,
            "venue": row.venue,
            "starts_at": row.starts_at.isoformat(),
            "is_demo": row.is_demo,
        }
    )


@router.post("/chat")
def public_chat(payload: ChatIn, db: Session = Depends(get_db)):
    if get_settings().app_env != "development":
        raise HTTPException(status_code=404, detail="Chat is available on the local server only")
    return envelope(answer_question(db, payload.message))


@router.get("/contact")
def public_contact(db: Session = Depends(get_db)):
    settings = get_public_settings(db)
    departments = db.scalars(select(Department).where(Department.deleted_at.is_(None))).all()
    return envelope(
        {
            "address": settings.get("contact.address"),
            "phone": settings.get("contact.phone"),
            "email": settings.get("contact.email"),
            "departments": [
                {"name": row.name, "email": row.contact_email or "[Department email placeholder]"} for row in departments
            ],
        }
    )


@router.post("/contact")
def submit_contact(payload: ContactIn, db: Session = Depends(get_db)):
    row = ContactEnquiry(
        kind=payload.kind,
        full_name=payload.full_name,
        email=str(payload.email),
        phone=payload.phone,
        message=payload.message,
        status="new",
        created_at=datetime.now(UTC),
    )
    db.add(row)
    db.commit()
    return envelope({"received": True})


@router.get("/search")
def public_search(q: str = Query(min_length=2), db: Session = Depends(get_db)):
    like = f"%{q}%"
    courses = db.scalars(select(Course).where(Course.name.ilike(like), Course.deleted_at.is_(None)).limit(8)).all()
    departments = db.scalars(select(Department).where(Department.name.ilike(like), Department.deleted_at.is_(None)).limit(8)).all()
    news = db.scalars(select(NewsArticle).where(NewsArticle.title.ilike(like), NewsArticle.deleted_at.is_(None)).limit(8)).all()
    events = db.scalars(select(Event).where(Event.title.ilike(like), Event.deleted_at.is_(None)).limit(8)).all()
    return envelope(
        {
            "courses": [{"slug": row.slug, "name": row.name, "is_demo": row.is_demo} for row in courses],
            "departments": [{"slug": row.slug, "name": row.name, "is_demo": row.is_demo} for row in departments],
            "news": [{"slug": row.slug, "title": row.title, "is_demo": row.is_demo} for row in news],
            "events": [{"slug": row.slug, "title": row.title, "is_demo": row.is_demo} for row in events],
        }
    )
