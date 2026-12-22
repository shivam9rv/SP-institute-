from datetime import UTC, date, datetime, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.academic import (
    AcademicYear,
    Assignment,
    AttendanceRecord,
    AttendanceSession,
    BookIssue,
    Course,
    CourseModule,
    CourseOffering,
    Department,
    DocumentRequest,
    Enrollment,
    Event,
    Examination,
    ExaminationSubject,
    Faculty,
    FacultyProfile,
    Invoice,
    LibraryBook,
    NewsArticle,
    Notification,
    NotificationRecipient,
    Programme,
    Result,
    Semester,
    StudentProfile,
    SupportTicket,
)
from app.models.cms import WebsitePage, WebsitePageSection
from app.models.identity import Role, User, UserRole

DEMO_PASSWORD = "ChangeMeDemo!23"

PAGES = {
    "about": [
        ("overview", "About the institute", "SP Institute of Technology is building a public website for study, research, campus life, and student services. Official overview copy will replace this DEMO introduction when it is published."),
        ("vision", "Vision", "DEMO vision: a technology institute known for careful teaching, practical laboratories, and graduates prepared for further study and work."),
        ("mission", "Mission", "DEMO mission: publish clear programme information, support students through the portal, and keep official records editable by the institute."),
    ],
    "about/history": [
        ("history", "History", "Official institutional history has not been published yet. This page will carry the confirmed timeline when the institute provides it."),
    ],
    "about/leadership": [
        ("leadership", "Leadership", "Leadership names will be published when confirmed. Name to be announced."),
    ],
    "about/accreditation": [
        ("accreditation", "Accreditation and Recognition", "Accreditation and recognition details will be published when confirmed. No ranking or approval is claimed on this DEMO page."),
    ],
    "academics": [
        ("overview", "Academics", "Explore DEMO programmes and courses while official offerings are confirmed. Each sample record is labelled DEMO and is not an official course list."),
        ("learning", "Learning approach", "DEMO teaching notes describe lectures, laboratory practice, assignments, and library study. Official regulations and calendars will be added later."),
    ],
    "admissions": [
        ("overview", "Admissions", "Admission dates, eligibility, and fees will be published by the institute. The notes below are a DEMO guide to how the admissions pages will work."),
        ("process", "How to apply", "DEMO steps: read the programme note, prepare identity and qualification documents, submit an enquiry, and wait for official dates. The full online application will open when admissions are published."),
        ("eligibility", "Eligibility", "Official eligibility will be published with each programme. DEMO programme pages currently show sample eligibility text only."),
    ],
    "admissions/fees": [
        ("fees", "Fees", "Fee information will be published by the institute. This page does not list official fees."),
    ],
    "admissions/apply": [
        ("apply", "Apply", "Online application will collect DEMO applications in development. Official intake details are not yet published. Use Contact for an admissions enquiry."),
    ],
    "research": [
        ("overview", "Research", "DEMO research activity covers student projects, laboratory practice, and applied engineering themes. Official centres and publications will appear when records are published."),
        ("themes", "DEMO research themes", "Computing systems, electronics and communication, mechanical design, and campus sustainability are shown here as labelled DEMO themes."),
        ("projects", "DEMO projects", "Sample projects include a campus energy dashboard, a library search prototype, and a student attendance study. These are demonstration records, not published institute projects."),
    ],
    "campus": [
        ("overview", "Campus", "DEMO campus notes describe classrooms, laboratories, the library, sports grounds, and student clubs. Official facility details will replace these samples."),
        ("labs", "Laboratories", "DEMO laboratories support electronics practice, computing work, and design projects. Photographs on this website are illustrative campus images."),
        ("library", "Library", "The DEMO library note describes quiet study, reference support, and course reading. Official hours and collections will be published later."),
    ],
    "achievements": [
        ("overview", "Achievements", "Official institute achievements have not been published. The cards on this page are labelled DEMO examples of how awards, projects, and student milestones can be presented."),
        ("projects", "DEMO project milestones", "DEMO 2026: student teams completed a campus navigation prototype, a water-quality sensor kit, and a public speaking showcase."),
        ("community", "DEMO campus milestones", "DEMO 2026: the institute website opened a student portal, a document request desk, and a public news and events listing."),
    ],
    "placements": [
        ("overview", "Placements", "Official placement records have not been published. The figures and recruiter names below are labelled DEMO samples for layout only."),
        ("summary", "DEMO placement snapshot", "DEMO sample: 120 students in the demonstration cohort, 96 DEMO offers recorded, and 18 DEMO organisations listed. These numbers are not official placement statistics."),
        ("support", "Placement preparation", "DEMO support includes CV clinics, interview practice, and internship briefings. Official placement policy will be published by the institute."),
    ],
    "contact": [
        ("contact", "Contact", "Use the contact form. Address, phone, and email remain editable placeholders until the institute publishes official contact details."),
    ],
}


def _user(db: Session, email: str, name: str, role: Role) -> User:
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        user = User(
            email=email,
            password_hash=hash_password(DEMO_PASSWORD),
            full_name=name,
            status="active",
            email_verified_at=datetime.now(UTC),
            is_demo=True,
        )
        db.add(user)
        db.flush()
    link = db.scalar(select(UserRole).where(UserRole.user_id == user.id, UserRole.role_id == role.id))
    if not link:
        db.add(UserRole(user_id=user.id, role_id=role.id))
    return user


def seed_demo(db: Session, admin: User) -> None:
    student_role = db.scalar(select(Role).where(Role.code == "student"))
    faculty_role = db.scalar(select(Role).where(Role.code == "faculty"))
    student_user = _user(db, "zara.p@example.net", "DEMO Student", student_role)
    faculty_user = _user(db, "iris.p@example.org", "DEMO Faculty", faculty_role)

    faculty = db.scalar(select(Faculty).where(Faculty.slug == "demo-engineering"))
    if not faculty:
        faculty = Faculty(name="DEMO Faculty of Engineering", slug="demo-engineering", summary="DEMO faculty record.", is_demo=True)
        db.add(faculty)
        db.flush()

    department = db.scalar(select(Department).where(Department.slug == "demo-cse"))
    if not department:
        department = Department(
            faculty_id=faculty.id,
            name="DEMO Computer Science",
            slug="demo-cse",
            code="DEMO-CSE",
            summary="DEMO department for catalogue demonstration.",
            contact_email="[Department email placeholder]",
            is_demo=True,
        )
        db.add(department)
        db.flush()

    programme = db.scalar(select(Programme).where(Programme.slug == "demo-btech-cse"))
    if not programme:
        programme = Programme(
            department_id=department.id,
            name="DEMO B.Tech Computer Science",
            slug="demo-btech-cse",
            code="DEMO-BT-CSE",
            level="ug",
            duration_months=48,
            study_mode="full_time",
            eligibility_summary="DEMO eligibility text. Official eligibility will be published by the institute.",
            category="engineering",
            overview="This is a labelled DEMO programme, not an official offering.",
            status="published",
            is_demo=True,
        )
        db.add(programme)
        db.flush()

    course = db.scalar(select(Course).where(Course.slug == "demo-data-structures"))
    if not course:
        course = Course(
            department_id=department.id,
            name="DEMO Data Structures",
            slug="demo-data-structures",
            code="DEMO-CS201",
            level="ug",
            duration_months=6,
            study_mode="full_time",
            eligibility_summary="DEMO eligibility text.",
            category="engineering",
            credits=Decimal("4.00"),
            overview="DEMO course used to demonstrate discovery and student academics.",
            status="published",
            is_demo=True,
        )
        db.add(course)
        db.flush()
        db.add(CourseModule(course_id=course.id, title="DEMO Module 1: Lists and trees", sequence=1, summary="DEMO module."))
        db.add(CourseModule(course_id=course.id, title="DEMO Module 2: Graphs", sequence=2, summary="DEMO module."))

    year = db.scalar(select(AcademicYear).where(AcademicYear.name == "2026-27"))
    if not year:
        year = AcademicYear(name="2026-27", starts_on=date(2026, 7, 1), ends_on=date(2027, 6, 30), is_current=True)
        db.add(year)
        db.flush()
    semester = db.scalar(select(Semester).where(Semester.academic_year_id == year.id, Semester.sequence == 1))
    if not semester:
        semester = Semester(
            academic_year_id=year.id,
            name="DEMO Semester 1",
            sequence=1,
            starts_on=date(2026, 7, 15),
            ends_on=date(2026, 12, 15),
            status="active",
        )
        db.add(semester)
        db.flush()

    faculty_profile = db.scalar(select(FacultyProfile).where(FacultyProfile.employee_id == "DEMO-FAC-001"))
    if not faculty_profile:
        faculty_profile = FacultyProfile(
            user_id=faculty_user.id,
            employee_id="DEMO-FAC-001",
            department_id=department.id,
            designation="DEMO Lecturer",
            bio="DEMO faculty profile.",
            public_slug="demo-faculty",
            is_public=True,
            is_demo=True,
        )
        db.add(faculty_profile)
        db.flush()

    student = db.scalar(select(StudentProfile).where(StudentProfile.student_id == "SPIT2026DEMO001"))
    if not student:
        student = StudentProfile(
            user_id=student_user.id,
            student_id="SPIT2026DEMO001",
            department_id=department.id,
            programme_id=programme.id,
            date_of_birth=date(2006, 1, 15),
            address="[Student address placeholder]",
            admission_year=2026,
            status="active",
            is_demo=True,
        )
        db.add(student)
        db.flush()

    offering = db.scalar(select(CourseOffering).where(CourseOffering.course_id == course.id, CourseOffering.semester_id == semester.id))
    if not offering:
        offering = CourseOffering(
            course_id=course.id, semester_id=semester.id, faculty_id=faculty_profile.id, section_code="A", status="open"
        )
        db.add(offering)
        db.flush()

    if not db.scalar(select(Enrollment).where(Enrollment.student_id == student.id, Enrollment.course_offering_id.is_(None))):
        db.add(
            Enrollment(
                student_id=student.id,
                programme_id=programme.id,
                academic_year_id=year.id,
                semester_id=semester.id,
                status="active",
                enrolled_on=date(2026, 7, 20),
            )
        )
    if not db.scalar(select(Enrollment).where(Enrollment.student_id == student.id, Enrollment.course_offering_id == offering.id)):
        db.add(
            Enrollment(
                student_id=student.id,
                programme_id=programme.id,
                academic_year_id=year.id,
                semester_id=semester.id,
                course_offering_id=offering.id,
                status="active",
                enrolled_on=date(2026, 7, 20),
            )
        )

    if not db.scalar(select(AttendanceSession).limit(1)):
        for offset, status in [(10, "present"), (8, "present"), (6, "late"), (4, "absent")]:
            session = AttendanceSession(
                course_offering_id=offering.id,
                session_date=date.today() - timedelta(days=offset),
                topic="DEMO class session",
                created_by=faculty_user.id,
                status="closed",
            )
            db.add(session)
            db.flush()
            db.add(
                AttendanceRecord(
                    session_id=session.id,
                    student_id=student.id,
                    status=status,
                    marked_by=faculty_user.id,
                    marked_at=datetime.now(UTC),
                )
            )

    if not db.scalar(select(Assignment).limit(1)):
        db.add(
            Assignment(
                course_offering_id=offering.id,
                title="DEMO Assignment 1",
                instructions="Submit a short DEMO response. This is not an official assessment.",
                due_at=datetime.now(UTC) + timedelta(days=7),
                max_marks=Decimal("20.00"),
                status="published",
                created_by=faculty_user.id,
            )
        )

    exam = db.scalar(select(Examination).limit(1))
    if not exam:
        exam = Examination(
            semester_id=semester.id,
            name="DEMO Internal Assessment",
            exam_type="internal",
            starts_on=date.today() + timedelta(days=14),
            ends_on=date.today() + timedelta(days=16),
            status="scheduled",
            is_demo=True,
        )
        db.add(exam)
        db.flush()
        db.add(
            ExaminationSubject(
                examination_id=exam.id,
                course_offering_id=offering.id,
                exam_date=date.today() + timedelta(days=14),
                max_marks=Decimal("50.00"),
                pass_marks=Decimal("20.00"),
            )
        )
        db.add(
            Result(
                student_id=student.id,
                semester_id=semester.id,
                examination_id=exam.id,
                sgpa=Decimal("8.10"),
                cgpa=Decimal("8.10"),
                status="published",
                published_at=datetime.now(UTC),
            )
        )

    if not db.scalar(select(Invoice).limit(1)):
        db.add(
            Invoice(
                invoice_number="DEMO-INV-0001",
                student_id=student.id,
                academic_year_id=year.id,
                issue_date=date.today(),
                due_date=date.today() + timedelta(days=20),
                total_amount=Decimal("1000.00"),
                amount_paid=Decimal("0.00"),
                status="issued",
                is_demo=True,
            )
        )

    book = db.scalar(select(LibraryBook).limit(1))
    if not book:
        book = LibraryBook(
            isbn="DEMO-ISBN-001",
            title="DEMO Introduction to Algorithms",
            authors="DEMO Author",
            copies_total=3,
            copies_available=2,
            status="available",
            is_demo=True,
        )
        db.add(book)
        db.flush()
        db.add(
            BookIssue(
                book_id=book.id,
                student_id=student.id,
                issued_at=datetime.now(UTC) - timedelta(days=3),
                due_at=datetime.now(UTC) + timedelta(days=11),
                status="issued",
                issued_by=admin.id,
            )
        )

    if not db.scalar(select(Notification).limit(1)):
        note = Notification(
            title="DEMO notification",
            body="This labelled DEMO notice is visible only to the DEMO student.",
            audience_type="user",
            created_by=admin.id,
            created_at=datetime.now(UTC),
        )
        db.add(note)
        db.flush()
        db.add(NotificationRecipient(notification_id=note.id, user_id=student_user.id))

    if not db.scalar(select(SupportTicket).limit(1)):
        db.add(SupportTicket(student_id=student.id, subject="DEMO support ticket", body="Sample ticket for the student portal.", status="open"))

    if not db.scalar(select(DocumentRequest).limit(1)):
        db.add(DocumentRequest(student_id=student.id, document_type="bonafide", purpose="DEMO request", status="requested"))

    _ensure_catalogue(db, faculty)
    _ensure_news_and_events(db)

    for slug, sections in PAGES.items():
        title = sections[0][1]
        page = db.scalar(select(WebsitePage).where(WebsitePage.slug == slug))
        if not page:
            page = WebsitePage(
                slug=slug,
                title=title,
                status="published",
                seo_title=f"{title} | SP Institute of Technology",
                is_placeholder=True,
            )
            db.add(page)
            db.flush()
        else:
            page.title = title
            page.is_placeholder = True
        existing = {section.key: section for section in page.sections}
        wanted = {key for key, _, _ in sections}
        for section in list(page.sections):
            if section.key not in wanted:
                db.delete(section)
        for index, (key, heading, body) in enumerate(sections):
            section = existing.get(key)
            if section:
                section.heading = heading
                section.body = body
                section.sort_order = index
            else:
                db.add(WebsitePageSection(page_id=page.id, key=key, heading=heading, body=body, sort_order=index, extra_json={}))


def _ensure_catalogue(db: Session, faculty: Faculty) -> None:
    departments = [
        ("demo-cse", "DEMO Computer Science", "DEMO-CSE", "DEMO department for computing programmes."),
        ("demo-ece", "DEMO Electronics", "DEMO-ECE", "DEMO department for electronics and communication."),
        ("demo-mech", "DEMO Mechanical Engineering", "DEMO-MECH", "DEMO department for design and manufacturing."),
        ("demo-civil", "DEMO Civil Engineering", "DEMO-CIVIL", "DEMO department for infrastructure studies."),
        ("demo-mgmt", "DEMO Management", "DEMO-MGMT", "DEMO department for management studies."),
    ]
    department_rows: dict[str, Department] = {}
    for slug, name, code, summary in departments:
        row = db.scalar(select(Department).where(Department.slug == slug))
        if not row:
            row = Department(
                faculty_id=faculty.id,
                name=name,
                slug=slug,
                code=code,
                summary=summary,
                contact_email="[Department email placeholder]",
                is_demo=True,
            )
            db.add(row)
            db.flush()
        department_rows[slug] = row

    programmes = [
        ("demo-cse", "demo-btech-cse", "DEMO B.Tech Computer Science", "DEMO-BT-CSE", "ug", 48),
        ("demo-ece", "demo-btech-ece", "DEMO B.Tech Electronics", "DEMO-BT-ECE", "ug", 48),
        ("demo-mech", "demo-btech-mech", "DEMO B.Tech Mechanical", "DEMO-BT-MECH", "ug", 48),
        ("demo-civil", "demo-diploma-civil", "DEMO Diploma in Civil Engineering", "DEMO-DP-CIVIL", "diploma", 36),
        ("demo-mgmt", "demo-mba", "DEMO MBA", "DEMO-MBA", "pg", 24),
        ("demo-cse", "demo-mtech-cse", "DEMO M.Tech Computer Science", "DEMO-MT-CSE", "pg", 24),
    ]
    for dept_slug, slug, name, code, level, months in programmes:
        if db.scalar(select(Programme).where(Programme.slug == slug)):
            continue
        db.add(
            Programme(
                department_id=department_rows[dept_slug].id,
                name=name,
                slug=slug,
                code=code,
                level=level,
                duration_months=months,
                study_mode="full_time",
                eligibility_summary="DEMO eligibility text. Official eligibility will be published by the institute.",
                category="engineering" if level != "pg" or "MBA" not in name else "management",
                overview="This is a labelled DEMO programme, not an official offering.",
                status="published",
                is_demo=True,
            )
        )

    courses = [
        ("demo-cse", "demo-data-structures", "DEMO Data Structures", "DEMO-CS201", "ug"),
        ("demo-cse", "demo-databases", "DEMO Database Systems", "DEMO-CS301", "ug"),
        ("demo-ece", "demo-digital-electronics", "DEMO Digital Electronics", "DEMO-EC201", "ug"),
        ("demo-mech", "demo-engineering-design", "DEMO Engineering Design", "DEMO-ME210", "ug"),
        ("demo-mgmt", "demo-organisational-behaviour", "DEMO Organisational Behaviour", "DEMO-MB510", "pg"),
    ]
    for dept_slug, slug, name, code, level in courses:
        if db.scalar(select(Course).where(Course.slug == slug)):
            continue
        course = Course(
            department_id=department_rows[dept_slug].id,
            name=name,
            slug=slug,
            code=code,
            level=level,
            duration_months=6,
            study_mode="full_time",
            eligibility_summary="DEMO eligibility text.",
            category="engineering",
            credits=Decimal("4.00"),
            overview="DEMO course used to demonstrate discovery and student academics.",
            status="published",
            is_demo=True,
        )
        db.add(course)
        db.flush()
        db.add(CourseModule(course_id=course.id, title=f"{name}: DEMO module 1", sequence=1, summary="DEMO module."))
        db.add(CourseModule(course_id=course.id, title=f"{name}: DEMO module 2", sequence=2, summary="DEMO module."))


def _ensure_news_and_events(db: Session) -> None:
    news_items = [
        ("demo-campus-briefing", "DEMO news: campus briefing", "A labelled DEMO news item.", "This DEMO article demonstrates the news listing. It is not an official institute announcement."),
        ("demo-lab-week", "DEMO news: laboratory practice week", "Sample story about laboratory sessions.", "DEMO students practised measurement, coding, and design reviews during a sample laboratory week."),
        ("demo-library-evening", "DEMO news: library study evening", "Sample story about library hours.", "A DEMO library evening gave students a quiet place to prepare assignments and group presentations."),
        ("demo-placement-clinic", "DEMO news: placement preparation clinic", "Sample story about career preparation.", "A DEMO clinic covered CV writing, interview practice, and internship questions. Official placement news will be published separately."),
    ]
    for slug, title, excerpt, body in news_items:
        existing_news = db.scalar(select(NewsArticle).where(NewsArticle.slug == slug))
        if existing_news:
            existing_news.title = title
            existing_news.excerpt = excerpt
            existing_news.body = body
            continue
        db.add(
            NewsArticle(
                title=title,
                slug=slug,
                excerpt=excerpt,
                body=body,
                status="published",
                published_at=datetime.now(UTC),
                is_featured=slug == "demo-campus-briefing",
                is_demo=True,
            )
        )

    events = [
        ("demo-open-session", "DEMO open information session", "A labelled DEMO event.", "This DEMO event is for development only.", "DEMO seminar hall", 12),
        ("demo-research-showcase", "DEMO research showcase", "Sample showcase of student projects.", "DEMO teams present prototypes and posters. This is not an official institute event.", "DEMO seminar hall", 20),
        ("demo-sports-meet", "DEMO campus sports meet", "Sample campus sports afternoon.", "A DEMO sports meet for students and staff. Official dates will be published later.", "DEMO sports ground", 28),
        ("demo-alumni-talk", "DEMO careers conversation", "Sample careers talk.", "A DEMO conversation about internships and further study. Speaker names will be announced when confirmed.", "DEMO auditorium", 35),
    ]
    for slug, title, summary, body, venue, days in events:
        existing_event = db.scalar(select(Event).where(Event.slug == slug))
        if existing_event:
            existing_event.title = title
            existing_event.summary = summary
            existing_event.body = body
            existing_event.venue = venue
            continue
        db.add(
            Event(
                title=title,
                slug=slug,
                summary=summary,
                body=body,
                venue=venue,
                starts_at=datetime.now(UTC) + timedelta(days=days),
                status="published",
                is_demo=True,
            )
        )
