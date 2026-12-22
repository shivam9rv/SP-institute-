import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.academic import Department, Event, NewsArticle, Programme
from app.services.public import get_public_settings

SUGGESTIONS = [
    "What is the contact number?",
    "What is the address?",
    "Which programmes are listed?",
    "How do I apply?",
    "How do I open the student portal?",
]


def _published(value: str | None, label: str) -> str:
    text = (value or "").strip()
    if not text or "placeholder" in text.lower():
        return f"The official {label} has not been published yet. The website currently shows {text or 'no value'}."
    return f"The {label} on the website is {text}."


def _has(text: str, *phrases: str) -> bool:
    return any(re.search(rf"\b{re.escape(phrase)}\b", text) for phrase in phrases)


def answer_question(db: Session, message: str) -> dict:
    text = " ".join(message.lower().split())
    settings = get_public_settings(db)

    if not text:
        return _reply("Please type a question. I can help with contact details, programmes, admissions, campus, and the student portal.")

    if _has(text, "hello", "hi", "hey", "help"):
        return _reply(
            "Hello. I am the local SP Institute assistant. I can share the contact details currently stored on the website, explain DEMO pages, and point you to admissions, programmes, and the student portal."
        )

    if _has(text, "phone", "contact number", "mobile", "call", "telephone"):
        return _reply(_published(settings.get("contact.phone"), "phone number") + " You can also use the Contact page to send an enquiry.")

    if _has(text, "address", "location", "where is", "campus address"):
        return _reply(_published(settings.get("contact.address"), "address") + " Official location details will appear on the Contact page when the institute publishes them.")

    if _has(text, "email", "mail"):
        return _reply(_published(settings.get("contact.email"), "email") + " Department emails are also placeholders until official contacts are published.")

    if _has(text, "contact"):
        phone = _published(settings.get("contact.phone"), "phone number")
        address = _published(settings.get("contact.address"), "address")
        email = _published(settings.get("contact.email"), "email")
        return _reply(f"{phone} {address} {email} Use /contact to send a message.")

    if _has(text, "programme", "programmes", "program", "programs", "course", "courses", "b.tech", "mba", "diploma"):
        programmes = db.scalars(select(Programme).where(Programme.status == "published", Programme.deleted_at.is_(None))).all()
        if not programmes:
            return _reply("No programmes are published yet.")
        names = ", ".join(row.name for row in programmes)
        return _reply(f"The website currently lists these labelled DEMO programmes: {names}. They are sample records, not an official course list. Open /academics/programmes to read each one.")

    if _has(text, "admission", "admissions", "apply", "application", "eligibility"):
        return _reply(
            "Official admission dates, eligibility, and fees have not been published. The Admissions page has a DEMO guide, and you can send an enquiry from /contact. The Apply page is at /admissions/apply."
        )

    if _has(text, "fee", "fees"):
        return _reply("Official fees have not been published. The fees page says the institute will publish fee information later. I cannot quote an official fee.")

    if _has(text, "placement", "placements", "job", "jobs", "recruit"):
        return _reply(
            "Official placement records have not been published. The Placements page shows labelled DEMO sample figures only. Those numbers are not official placement statistics."
        )

    if _has(text, "achievement", "achievements", "award", "awards", "ranking", "rankings"):
        return _reply(
            "Official achievements, awards, and rankings have not been published. The Achievements page shows labelled DEMO examples only."
        )

    if _has(text, "research", "lab", "laboratory"):
        return _reply("The Research page describes labelled DEMO themes and sample projects. Official centres and publications will appear when records are published.")

    if _has(text, "campus", "library", "hostel", "sport", "sports"):
        return _reply("The Campus page has DEMO notes on classrooms, laboratories, the library, and student activities. Official facility details are not published yet.")

    if _has(text, "student portal", "student login", "attendance", "student"):
        return _reply(
            "Students sign in at /student/login with a student ID or email. The local DEMO student is SPIT2026DEMO001. After login, students can open attendance, assignments, fees, library, and documents."
        )

    if _has(text, "admin", "staff login"):
        return _reply("Staff sign in at /admin/login. Use the staff account created for this local site. I do not share staff passwords in chat.")

    if _has(text, "news"):
        news = db.scalars(select(NewsArticle).where(NewsArticle.status == "published", NewsArticle.deleted_at.is_(None))).all()
        titles = ", ".join(row.title for row in news[:4]) or "no news items"
        return _reply(f"Current news items: {titles}. Open /news to read them. Sample stories are labelled DEMO.")

    if _has(text, "event", "events"):
        events = db.scalars(select(Event).where(Event.status == "published", Event.deleted_at.is_(None))).all()
        titles = ", ".join(row.title for row in events[:4]) or "no events"
        return _reply(f"Current events: {titles}. Open /events for dates and venues. Sample events are labelled DEMO.")

    if _has(text, "department", "departments"):
        departments = db.scalars(select(Department).where(Department.deleted_at.is_(None))).all()
        names = ", ".join(row.name for row in departments) or "no departments"
        return _reply(f"Departments currently listed: {names}. These are labelled DEMO records.")

    if _has(text, "history", "leadership", "accreditation", "director", "chairman"):
        return _reply(
            "Official history, leadership names, and accreditation have not been published. Those pages stay as placeholders until the institute confirms the details."
        )

    return _reply(
        "I can help with contact details, programmes, admissions, fees, campus, research, placements, news, events, and portal login. Try one of the suggested questions."
    )


def _reply(text: str) -> dict:
    return {"reply": text, "suggestions": SUGGESTIONS}
