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
    "about": ("About", "SP Institute of Technology is presented here with editable placeholder copy until official text is published."),
    "about/history": ("History", "Institutional history will be published here."),
    "about/leadership": ("Leadership", "Leadership names will be published when confirmed. Name to be announced."),
    "about/accreditation": ("Accreditation and Recognition", "Accreditation details will be published when confirmed."),
    "academics": ("Academics", "Explore DEMO programmes and courses while official offerings are confirmed."),
    "admissions": ("Admissions", "Admission dates, eligibility, and fees will be published by the institute."),
    "admissions/fees": ("Fees", "Fee information will be published by the institute."),
    "admissions/apply": ("Apply", "Online application will collect DEMO applications in development. Official intake details are not yet published."),
    "research": ("Research", "Research centres, projects, and publications will appear here when records are published."),
    "campus": ("Campus", "Campus facilities and student activities will appear here when records are published."),
    "contact": ("Contact", "Use the contact form. Address, phone, and email remain editable placeholders."),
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

    if not db.scalar(select(NewsArticle).limit(1)):
        db.add(
            NewsArticle(
                title="DEMO news: campus briefing",
                slug="demo-campus-briefing",
                excerpt="A labelled DEMO news item.",
                body="This DEMO article demonstrates the news listing. It is not an official institute announcement.",
                status="published",
                published_at=datetime.now(UTC),
                is_featured=True,
                is_demo=True,
            )
        )

    if not db.scalar(select(Event).limit(1)):
        db.add(
            Event(
                title="DEMO open information session",
                slug="demo-open-session",
                summary="A labelled DEMO event.",
                body="This DEMO event is for development only.",
                venue="[Venue placeholder]",
                starts_at=datetime.now(UTC) + timedelta(days=12),
                status="published",
                is_demo=True,
            )
        )

    for slug, (title, body) in PAGES.items():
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
            db.add(WebsitePageSection(page_id=page.id, key="body", heading=title, body=body, sort_order=0, extra_json={}))
