from datetime import date, datetime, time
from decimal import Decimal
from uuid import UUID

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text, Time, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk


class Faculty(TimestampMixin, Base):
    __tablename__ = "faculties"

    id: Mapped[UUID] = uuid_pk()
    name: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Department(TimestampMixin, Base):
    __tablename__ = "departments"

    id: Mapped[UUID] = uuid_pk()
    faculty_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("faculties.id"), index=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text)
    contact_email: Mapped[str | None] = mapped_column(Text)
    contact_phone: Mapped[str | None] = mapped_column(Text)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Programme(TimestampMixin, Base):
    __tablename__ = "programmes"

    id: Mapped[UUID] = uuid_pk()
    department_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("departments.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    level: Mapped[str] = mapped_column(String(16), nullable=False)
    duration_months: Mapped[int] = mapped_column(Integer, nullable=False)
    study_mode: Mapped[str] = mapped_column(String(32), nullable=False)
    eligibility_summary: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str | None] = mapped_column(String(64))
    overview: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    department: Mapped[Department] = relationship()


class Course(TimestampMixin, Base):
    __tablename__ = "courses"

    id: Mapped[UUID] = uuid_pk()
    department_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("departments.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    level: Mapped[str] = mapped_column(String(16), nullable=False)
    duration_months: Mapped[int | None] = mapped_column(Integer)
    study_mode: Mapped[str] = mapped_column(String(32), nullable=False)
    eligibility_summary: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str | None] = mapped_column(String(64))
    credits: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    overview: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    department: Mapped[Department] = relationship()
    modules: Mapped[list["CourseModule"]] = relationship(back_populates="course", order_by="CourseModule.sequence")


class CourseModule(Base):
    __tablename__ = "course_modules"
    __table_args__ = (UniqueConstraint("course_id", "sequence", name="uq_course_modules_sequence"),)

    id: Mapped[UUID] = uuid_pk()
    course_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("courses.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    code: Mapped[str | None] = mapped_column(String(32))
    sequence: Mapped[int] = mapped_column(Integer, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text)
    credits: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))

    course: Mapped[Course] = relationship(back_populates="modules")


class AcademicYear(Base):
    __tablename__ = "academic_years"

    id: Mapped[UUID] = uuid_pk()
    name: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    starts_on: Mapped[date] = mapped_column(Date, nullable=False)
    ends_on: Mapped[date] = mapped_column(Date, nullable=False)
    is_current: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class Semester(Base):
    __tablename__ = "semesters"
    __table_args__ = (UniqueConstraint("academic_year_id", "sequence", name="uq_semesters_year_sequence"),)

    id: Mapped[UUID] = uuid_pk()
    academic_year_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("academic_years.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    sequence: Mapped[int] = mapped_column(Integer, nullable=False)
    starts_on: Mapped[date] = mapped_column(Date, nullable=False)
    ends_on: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")


class StudentProfile(TimestampMixin, Base):
    __tablename__ = "student_profiles"

    id: Mapped[UUID] = uuid_pk()
    user_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False)
    student_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    department_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("departments.id"))
    programme_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("programmes.id"))
    date_of_birth: Mapped[date | None] = mapped_column(Date)
    gender: Mapped[str | None] = mapped_column(String(32))
    address: Mapped[str | None] = mapped_column(Text)
    admission_year: Mapped[int | None] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    programme: Mapped[Programme | None] = relationship()
    department: Mapped[Department | None] = relationship()


class FacultyProfile(TimestampMixin, Base):
    __tablename__ = "faculty_profiles"

    id: Mapped[UUID] = uuid_pk()
    user_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False)
    employee_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    department_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("departments.id"))
    designation: Mapped[str | None] = mapped_column(Text)
    bio: Mapped[str | None] = mapped_column(Text)
    public_slug: Mapped[str | None] = mapped_column(String(255), unique=True)
    is_public: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class CourseOffering(Base):
    __tablename__ = "course_offerings"
    __table_args__ = (UniqueConstraint("course_id", "semester_id", "section_code", name="uq_course_offerings"),)

    id: Mapped[UUID] = uuid_pk()
    course_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("courses.id"), nullable=False, index=True)
    semester_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("semesters.id"), nullable=False, index=True)
    faculty_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("faculty_profiles.id"))
    section_code: Mapped[str] = mapped_column(String(16), nullable=False, default="A")
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="open")

    course: Mapped[Course] = relationship()


class Enrollment(Base):
    __tablename__ = "enrollments"

    id: Mapped[UUID] = uuid_pk()
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    programme_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("programmes.id"), nullable=False)
    academic_year_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("academic_years.id"), nullable=False)
    semester_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("semesters.id"))
    course_offering_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("course_offerings.id"))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")
    enrolled_on: Mapped[date] = mapped_column(Date, nullable=False)


class AttendanceSession(Base):
    __tablename__ = "attendance_sessions"

    id: Mapped[UUID] = uuid_pk()
    course_offering_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("course_offerings.id"), nullable=False, index=True)
    session_date: Mapped[date] = mapped_column(Date, nullable=False)
    starts_at: Mapped[time | None] = mapped_column(Time)
    topic: Mapped[str | None] = mapped_column(Text)
    created_by: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="closed")

    offering: Mapped[CourseOffering] = relationship()


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"
    __table_args__ = (UniqueConstraint("session_id", "student_id", name="uq_attendance_session_student"),)

    id: Mapped[UUID] = uuid_pk()
    session_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("attendance_sessions.id"), nullable=False, index=True)
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    marked_by: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    marked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    session: Mapped[AttendanceSession] = relationship()


class Assignment(TimestampMixin, Base):
    __tablename__ = "assignments"

    id: Mapped[UUID] = uuid_pk()
    course_offering_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("course_offerings.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    instructions: Mapped[str | None] = mapped_column(Text)
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    max_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    created_by: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    offering: Mapped[CourseOffering] = relationship()


class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"
    __table_args__ = (UniqueConstraint("assignment_id", "student_id", name="uq_assignment_student"),)

    id: Mapped[UUID] = uuid_pk()
    assignment_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("assignments.id"), nullable=False, index=True)
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    body: Mapped[str | None] = mapped_column(Text)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft")
    marks: Mapped[Decimal | None] = mapped_column(Numeric(6, 2))
    feedback: Mapped[str | None] = mapped_column(Text)


class Examination(Base):
    __tablename__ = "examinations"

    id: Mapped[UUID] = uuid_pk()
    semester_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("semesters.id"), nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    exam_type: Mapped[str] = mapped_column(String(32), nullable=False)
    starts_on: Mapped[date] = mapped_column(Date, nullable=False)
    ends_on: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="scheduled")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class ExaminationSubject(Base):
    __tablename__ = "examination_subjects"

    id: Mapped[UUID] = uuid_pk()
    examination_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("examinations.id"), nullable=False, index=True)
    course_offering_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("course_offerings.id"), nullable=False)
    exam_date: Mapped[date] = mapped_column(Date, nullable=False)
    starts_at: Mapped[time | None] = mapped_column(Time)
    max_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    pass_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)

    examination: Mapped[Examination] = relationship()
    offering: Mapped[CourseOffering] = relationship()


class Result(Base):
    __tablename__ = "results"

    id: Mapped[UUID] = uuid_pk()
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    semester_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("semesters.id"), nullable=False)
    examination_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("examinations.id"))
    sgpa: Mapped[Decimal | None] = mapped_column(Numeric(4, 2))
    cgpa: Mapped[Decimal | None] = mapped_column(Numeric(4, 2))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Invoice(TimestampMixin, Base):
    __tablename__ = "invoices"

    id: Mapped[UUID] = uuid_pk()
    invoice_number: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    academic_year_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("academic_years.id"), nullable=False)
    issue_date: Mapped[date] = mapped_column(Date, nullable=False)
    due_date: Mapped[date] = mapped_column(Date, nullable=False)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    amount_paid: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="issued")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class LibraryBook(TimestampMixin, Base):
    __tablename__ = "library_books"

    id: Mapped[UUID] = uuid_pk()
    isbn: Mapped[str | None] = mapped_column(String(32))
    title: Mapped[str] = mapped_column(Text, nullable=False)
    authors: Mapped[str] = mapped_column(Text, nullable=False)
    copies_total: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    copies_available: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="available")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class BookIssue(Base):
    __tablename__ = "book_issues"

    id: Mapped[UUID] = uuid_pk()
    book_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("library_books.id"), nullable=False, index=True)
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    returned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="issued")
    issued_by: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    book: Mapped[LibraryBook] = relationship()


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[UUID] = uuid_pk()
    title: Mapped[str] = mapped_column(Text, nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    audience_type: Mapped[str] = mapped_column(String(32), nullable=False, default="user")
    created_by: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class NotificationRecipient(Base):
    __tablename__ = "notification_recipients"

    notification_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("notifications.id"), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"), primary_key=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    notification: Mapped[Notification] = relationship()


class SupportTicket(TimestampMixin, Base):
    __tablename__ = "support_tickets"

    id: Mapped[UUID] = uuid_pk()
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    subject: Mapped[str] = mapped_column(Text, nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="open")


class DocumentRequest(TimestampMixin, Base):
    __tablename__ = "document_requests"

    id: Mapped[UUID] = uuid_pk()
    student_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("student_profiles.id"), nullable=False, index=True)
    document_type: Mapped[str] = mapped_column(String(32), nullable=False)
    purpose: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="requested")


class NewsArticle(TimestampMixin, Base):
    __tablename__ = "news_articles"

    id: Mapped[UUID] = uuid_pk()
    title: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    excerpt: Mapped[str | None] = mapped_column(Text)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Event(TimestampMixin, Base):
    __tablename__ = "events"

    id: Mapped[UUID] = uuid_pk()
    title: Mapped[str] = mapped_column(Text, nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text)
    body: Mapped[str | None] = mapped_column(Text)
    venue: Mapped[str | None] = mapped_column(Text)
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="published")
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class ContactEnquiry(Base):
    __tablename__ = "contact_enquiries"

    id: Mapped[UUID] = uuid_pk()
    kind: Mapped[str] = mapped_column(String(32), nullable=False, default="general")
    full_name: Mapped[str] = mapped_column(Text, nullable=False)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    phone: Mapped[str | None] = mapped_column(Text)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
