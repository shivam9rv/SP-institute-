from datetime import UTC, datetime

from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.academic import Course, Department, Event, NewsArticle, Programme
from app.models.cms import Announcement, NavigationItem, SiteSetting, WebsitePage


PUBLIC_SETTING_KEYS = {
    "institute.name",
    "hero.headline",
    "contact.address",
    "contact.phone",
    "contact.email",
    "contact.map_embed_url",
}


def get_public_settings(db: Session) -> dict[str, str]:
    rows = db.scalars(select(SiteSetting).where(SiteSetting.key.in_(PUBLIC_SETTING_KEYS))).all()
    return {row.key: row.value for row in rows}


def get_navigation(db: Session) -> dict[str, list[dict]]:
    rows = db.scalars(
        select(NavigationItem).where(NavigationItem.is_visible.is_(True)).order_by(NavigationItem.menu, NavigationItem.sort_order)
    ).all()
    grouped: dict[str, list[dict]] = {"header": [], "footer": [], "important_links": []}
    for row in rows:
        grouped.setdefault(row.menu, []).append({"id": str(row.id), "label": row.label, "href": row.href})
    return grouped


def get_announcements(db: Session, placement: str | None = None) -> list[dict]:
    now = datetime.now(UTC)
    stmt = select(Announcement).where(Announcement.status == "published")
    if placement:
        stmt = stmt.where(Announcement.placement == placement)
    stmt = stmt.where(or_(Announcement.starts_at.is_(None), Announcement.starts_at <= now))
    stmt = stmt.where(or_(Announcement.ends_at.is_(None), Announcement.ends_at >= now))
    rows = db.scalars(stmt.order_by(Announcement.created_at.desc())).all()
    return [
        {
            "id": str(row.id),
            "title": row.title,
            "body": row.body,
            "href": row.href,
            "placement": row.placement,
            "is_demo": row.is_demo,
        }
        for row in rows
    ]


def _section_map(page: WebsitePage | None) -> dict[str, dict]:
    if not page:
        return {}
    return {
        section.key: {
            "heading": section.heading,
            "body": section.body,
            "extra": section.extra_json or {},
        }
        for section in page.sections
    }


def get_home(db: Session) -> dict:
    settings = get_public_settings(db)
    page = db.scalar(
        select(WebsitePage)
        .options(selectinload(WebsitePage.sections))
        .where(WebsitePage.slug == "home", WebsitePage.status == "published", WebsitePage.deleted_at.is_(None))
    )
    sections = _section_map(page)
    hero = sections.get("hero", {})
    extra = hero.get("extra") or {}
    buttons = extra.get("buttons") or [
        {"label": "Explore Programmes", "href": "/academics/programmes"},
        {"label": "Apply Now", "href": "/admissions/apply"},
        {"label": "Discover Our Institute", "href": "/about"},
    ]
    headline = settings.get("hero.headline") or hero.get("heading") or "Building Knowledge. Inspiring Innovation. Shaping Tomorrow."
    nav = get_navigation(db)
    programmes = db.scalars(select(Programme).where(Programme.status == "published", Programme.deleted_at.is_(None)).limit(6)).all()
    departments = db.scalars(select(Department).where(Department.deleted_at.is_(None)).limit(6)).all()
    news = db.scalars(
        select(NewsArticle).where(NewsArticle.status == "published", NewsArticle.deleted_at.is_(None)).order_by(NewsArticle.published_at.desc()).limit(3)
    ).all()
    events = db.scalars(
        select(Event).where(Event.status == "published", Event.deleted_at.is_(None)).order_by(Event.starts_at).limit(3)
    ).all()
    return {
        "hero": {
            "headline": headline,
            "body": hero.get("body"),
            "buttons": buttons,
        },
        "introduction": sections.get("introduction"),
        "programmes": [
            {"slug": row.slug, "name": row.name, "level": row.level, "is_demo": row.is_demo} for row in programmes
        ],
        "departments": [
            {"slug": row.slug, "name": row.name, "is_demo": row.is_demo} for row in departments
        ],
        "why_choose": sections.get("why_choose"),
        "research": sections.get("research"),
        "campus_life": sections.get("campus_life"),
        "news": [
            {"slug": row.slug, "title": row.title, "excerpt": row.excerpt, "is_demo": row.is_demo} for row in news
        ],
        "events": [
            {"slug": row.slug, "title": row.title, "starts_at": row.starts_at.isoformat(), "is_demo": row.is_demo} for row in events
        ],
        "admission_announcement": sections.get("admission_announcement"),
        "testimonials": [],
        "partners": [],
        "gallery": [],
        "important_links": nav.get("important_links", []),
        "announcements": get_announcements(db, "bar"),
        "is_placeholder": True if page and page.is_placeholder else False,
    }
