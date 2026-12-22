from datetime import UTC, datetime

from sqlalchemy import select

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.cms import Announcement, NavigationItem, SiteSetting, WebsitePage, WebsitePageSection
from app.models.identity import Permission, Role, RolePermission, User, UserRole
from app.seed.demo import seed_demo

ROLES = [
    ("super_admin", "Super Admin"),
    ("admin", "Admin"),
    ("admission_officer", "Admission Officer"),
    ("academic_administrator", "Academic Administrator"),
    ("examination_officer", "Examination Officer"),
    ("accounts_officer", "Accounts Officer"),
    ("faculty", "Faculty"),
    ("student", "Student"),
    ("applicant", "Applicant"),
]

PERMISSIONS = [
    "users.read",
    "users.write",
    "roles.assign",
    "students.read",
    "students.write",
    "faculty.read",
    "faculty.write",
    "departments.write",
    "programmes.write",
    "courses.write",
    "admissions.read",
    "admissions.review",
    "admissions.decide",
    "attendance.read",
    "attendance.write",
    "assignments.write",
    "assignments.grade",
    "exams.write",
    "marks.write",
    "results.publish",
    "finance.read",
    "finance.write",
    "payments.record",
    "library.write",
    "cms.read",
    "cms.write",
    "cms.publish",
    "news.write",
    "events.write",
    "research.write",
    "notifications.send",
    "reports.export",
    "audit.read",
    "settings.write",
]

SETTINGS = {
    "institute.name": "SP Institute of Technology",
    "hero.headline": "Building Knowledge. Inspiring Innovation. Shaping Tomorrow.",
    "contact.address": "[Address placeholder]",
    "contact.phone": "[Phone placeholder]",
    "contact.email": "[Email placeholder]",
    "contact.map_embed_url": "",
}

HEADER_NAV = [
    ("About", "/about"),
    ("Academics", "/academics"),
    ("Admissions", "/admissions"),
    ("Research", "/research"),
    ("Campus", "/campus"),
    ("Achievements", "/achievements"),
    ("Placements", "/placements"),
    ("News", "/news"),
    ("Events", "/events"),
    ("Contact", "/contact"),
]

FOOTER_NAV = [
    ("Student portal", "/student"),
    ("Admin portal", "/admin"),
    ("Apply Now", "/admissions/apply"),
    ("Contact", "/contact"),
]

HOME_SECTIONS = [
    ("hero", "Building Knowledge. Inspiring Innovation. Shaping Tomorrow.", "A public institute website for study, research, campus life, and student opportunity. Official history, leadership, accreditation, and fees will appear here when published."),
    ("introduction", "A place to learn, build, and belong", "SP Institute of Technology brings teaching, laboratories, library study, and campus life into one public website. The pages below use clearly labelled DEMO records so visitors can see how the institute site will look once official copy is published."),
    ("why_choose", "Why choose SP Institute of Technology", "Students can explore programmes, campus facilities, research activity, and placement preparation from one website. Official reasons and outcomes will replace these DEMO notes when the institute publishes them."),
    ("research", "Research and innovation", "DEMO research themes include computing, electronics, design, and applied engineering. Official centres, projects, and publications will appear when records are published."),
    ("campus_life", "Campus life", "DEMO campus notes cover classrooms, laboratories, the library, sports, and student clubs. Official facility details will replace these samples."),
    ("admission_announcement", "Admissions", "Admission dates, eligibility, and fees will be published by the institute. Until then, visitors can read the DEMO admissions guide and use the enquiry form."),
]


def upsert_setting(db, key: str, value: str) -> None:
    row = db.get(SiteSetting, key)
    now = datetime.now(UTC)
    if row:
        row.value = value
        row.updated_at = now
    else:
        db.add(SiteSetting(key=key, value=value, updated_at=now))


def seed() -> None:
    settings = get_settings()
    db = SessionLocal()
    try:
        roles: dict[str, Role] = {}
        for code, name in ROLES:
            role = db.scalar(select(Role).where(Role.code == code))
            if not role:
                role = Role(code=code, name=name)
                db.add(role)
                db.flush()
            roles[code] = role

        permissions: dict[str, Permission] = {}
        for code in PERMISSIONS:
            perm = db.scalar(select(Permission).where(Permission.code == code))
            if not perm:
                perm = Permission(code=code, description=code)
                db.add(perm)
                db.flush()
            permissions[code] = perm

        super_role = roles["super_admin"]
        for perm in permissions.values():
            exists = db.scalar(
                select(RolePermission).where(
                    RolePermission.role_id == super_role.id,
                    RolePermission.permission_id == perm.id,
                )
            )
            if not exists:
                db.add(RolePermission(role_id=super_role.id, permission_id=perm.id))

        admin = db.scalar(select(User).where(User.email == settings.super_admin_email.lower()))
        if not admin:
            admin = User(
                email=settings.super_admin_email.lower(),
                password_hash=hash_password(settings.super_admin_password),
                full_name=settings.super_admin_name,
                status="active",
                email_verified_at=datetime.now(UTC),
                is_demo=True,
            )
            db.add(admin)
            db.flush()
        link = db.scalar(select(UserRole).where(UserRole.user_id == admin.id, UserRole.role_id == super_role.id))
        if not link:
            db.add(UserRole(user_id=admin.id, role_id=super_role.id))

        for key, value in SETTINGS.items():
            upsert_setting(db, key, value)

        home = db.scalar(select(WebsitePage).where(WebsitePage.slug == "home"))
        if home:
            existing = {section.key: section for section in home.sections}
            for index, (key, heading, body) in enumerate(HOME_SECTIONS):
                section = existing.get(key)
                if section:
                    section.heading = heading
                    section.body = body
                    section.sort_order = index
        if not home:
            home = WebsitePage(
                slug="home",
                title="SP Institute of Technology",
                template="home",
                status="published",
                seo_title="SP Institute of Technology",
                seo_description="Official website of SP Institute of Technology.",
                is_placeholder=True,
            )
            db.add(home)
            db.flush()
            for index, (key, heading, body) in enumerate(HOME_SECTIONS):
                extra = {}
                if key == "hero":
                    extra = {
                        "buttons": [
                            {"label": "Explore Programmes", "href": "/academics/programmes"},
                            {"label": "Apply Now", "href": "/admissions/apply"},
                            {"label": "Discover Our Institute", "href": "/about"},
                        ]
                    }
                db.add(
                    WebsitePageSection(
                        page_id=home.id,
                        key=key,
                        heading=heading,
                        body=body,
                        sort_order=index,
                        extra_json=extra,
                    )
                )

        if not db.scalar(select(Announcement).limit(1)):
            db.add(
                Announcement(
                    title="DEMO announcement: official notices will appear here",
                    body="This is a labelled DEMO announcement for development. Replace it from the CMS.",
                    href="/admissions",
                    placement="bar",
                    status="published",
                    is_demo=True,
                )
            )

        nav_rows = db.scalars(select(NavigationItem)).all()
        existing_nav = {(row.menu, row.href): row for row in nav_rows}
        for index, (label, href) in enumerate(HEADER_NAV):
            row = existing_nav.get(("header", href))
            if row:
                row.label = label
                row.sort_order = index
                row.is_visible = True
            else:
                db.add(NavigationItem(menu="header", label=label, href=href, sort_order=index, is_visible=True))
        for index, (label, href) in enumerate(FOOTER_NAV):
            if ("footer", href) not in existing_nav:
                db.add(NavigationItem(menu="footer", label=label, href=href, sort_order=index, is_visible=True))
        if ("important_links", "/admissions") not in existing_nav:
            db.add(NavigationItem(menu="important_links", label="Admissions", href="/admissions", sort_order=0, is_visible=True))
        if ("important_links", "/contact") not in existing_nav:
            db.add(NavigationItem(menu="important_links", label="Contact", href="/contact", sort_order=1, is_visible=True))
        if ("important_links", "/placements") not in existing_nav:
            db.add(NavigationItem(menu="important_links", label="Placements", href="/placements", sort_order=2, is_visible=True))

        if settings.seed_demo:
            seed_demo(db, admin)

        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seed completed")
