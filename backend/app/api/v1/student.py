from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import get_current_user, require_student
from app.core.errors import envelope
from app.db.session import get_db
from app.models.academic import (
    Assignment,
    AssignmentSubmission,
    AttendanceRecord,
    AttendanceSession,
    BookIssue,
    CourseOffering,
    DocumentRequest,
    Enrollment,
    ExaminationSubject,
    Invoice,
    LibraryBook,
    NotificationRecipient,
    Result,
    StudentProfile,
    SupportTicket,
)
from app.models.identity import User

router = APIRouter(prefix="/student", tags=["student"])


class ProfileUpdate(BaseModel):
    phone: str | None = None
    address: str | None = None


class SubmissionIn(BaseModel):
    body: str = Field(min_length=3)


class TicketIn(BaseModel):
    subject: str = Field(min_length=3)
    body: str = Field(min_length=3)


class DocumentIn(BaseModel):
    document_type: str
    purpose: str | None = None


def _profile_payload(profile: StudentProfile, user: User) -> dict:
    return {
        "student_id": profile.student_id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "address": profile.address,
        "date_of_birth": profile.date_of_birth.isoformat() if profile.date_of_birth else None,
        "programme": profile.programme.name if profile.programme else None,
        "department": profile.department.name if profile.department else None,
        "status": profile.status,
        "is_demo": profile.is_demo,
    }


@router.get("/dashboard")
def dashboard(profile: StudentProfile = Depends(require_student), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = db.scalars(select(AttendanceRecord).where(AttendanceRecord.student_id == profile.id)).all()
    present = sum(1 for row in records if row.status in {"present", "late"})
    attendance_pct = round((present / len(records)) * 100, 1) if records else 0
    assignments = db.scalars(
        select(Assignment)
        .join(Enrollment, Enrollment.course_offering_id == Assignment.course_offering_id)
        .where(Enrollment.student_id == profile.id, Assignment.status == "published")
        .order_by(Assignment.due_at)
    ).all()
    result = db.scalar(
        select(Result).where(Result.student_id == profile.id, Result.status == "published").order_by(Result.published_at.desc())
    )
    invoice = db.scalar(select(Invoice).where(Invoice.student_id == profile.id).order_by(Invoice.due_date))
    unread = db.scalar(
        select(func.count()).select_from(NotificationRecipient).where(
            NotificationRecipient.user_id == user.id, NotificationRecipient.read_at.is_(None)
        )
    )
    return envelope(
        {
            "student_id": profile.student_id,
            "full_name": user.full_name,
            "programme": profile.programme.name if profile.programme else None,
            "attendance_percent": attendance_pct,
            "upcoming_assignments": len(assignments),
            "latest_result": {"sgpa": str(result.sgpa), "cgpa": str(result.cgpa)} if result else None,
            "fee_due": str(invoice.total_amount - invoice.amount_paid) if invoice else "0.00",
            "unread_notifications": unread or 0,
            "is_demo": profile.is_demo,
        }
    )


@router.get("/profile")
def get_profile(profile: StudentProfile = Depends(require_student), user: User = Depends(get_current_user)):
    return envelope(_profile_payload(profile, user))


@router.patch("/profile")
def update_profile(
    payload: ProfileUpdate,
    profile: StudentProfile = Depends(require_student),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.phone is not None:
        user.phone = payload.phone
    if payload.address is not None:
        profile.address = payload.address
    db.commit()
    db.refresh(profile)
    db.refresh(user)
    return envelope(_profile_payload(profile, user))


@router.get("/attendance")
def attendance(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(AttendanceRecord)
        .options(selectinload(AttendanceRecord.session).selectinload(AttendanceSession.offering).selectinload(CourseOffering.course))
        .where(AttendanceRecord.student_id == profile.id)
    ).all()
    by_course: dict[str, dict] = {}
    items = []
    for row in rows:
        course = row.session.offering.course
        bucket = by_course.setdefault(course.code, {"course": course.name, "code": course.code, "present": 0, "total": 0})
        bucket["total"] += 1
        if row.status in {"present", "late"}:
            bucket["present"] += 1
        items.append(
            {
                "date": row.session.session_date.isoformat(),
                "course": course.name,
                "topic": row.session.topic,
                "status": row.status,
            }
        )
    summary = []
    for bucket in by_course.values():
        pct = round((bucket["present"] / bucket["total"]) * 100, 1) if bucket["total"] else 0
        summary.append({**bucket, "percent": pct})
    return envelope({"summary": summary, "records": items, "is_demo": profile.is_demo})


@router.get("/academics")
def academics(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    offerings = db.scalars(
        select(CourseOffering)
        .options(selectinload(CourseOffering.course))
        .join(Enrollment, Enrollment.course_offering_id == CourseOffering.id)
        .where(Enrollment.student_id == profile.id)
    ).all()
    return envelope(
        {
            "programme": profile.programme.name if profile.programme else None,
            "department": profile.department.name if profile.department else None,
            "courses": [
                {
                    "code": offering.course.code,
                    "name": offering.course.name,
                    "credits": str(offering.course.credits) if offering.course.credits is not None else None,
                    "is_demo": offering.course.is_demo,
                }
                for offering in offerings
            ],
            "is_demo": profile.is_demo,
        }
    )


@router.get("/assignments")
def assignments(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Assignment)
        .options(selectinload(Assignment.offering).selectinload(CourseOffering.course))
        .join(Enrollment, Enrollment.course_offering_id == Assignment.course_offering_id)
        .where(Enrollment.student_id == profile.id, Assignment.deleted_at.is_(None))
        .order_by(Assignment.due_at)
    ).all()
    data = []
    for row in rows:
        submission = db.scalar(
            select(AssignmentSubmission).where(
                AssignmentSubmission.assignment_id == row.id, AssignmentSubmission.student_id == profile.id
            )
        )
        data.append(
            {
                "id": str(row.id),
                "title": row.title,
                "course": row.offering.course.name,
                "due_at": row.due_at.isoformat(),
                "status": submission.status if submission else "pending",
                "marks": str(submission.marks) if submission and submission.marks is not None else None,
            }
        )
    return envelope(data)


@router.get("/assignments/{assignment_id}")
def assignment_detail(assignment_id: UUID, profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    row = db.scalar(
        select(Assignment)
        .options(selectinload(Assignment.offering).selectinload(CourseOffering.course))
        .join(Enrollment, Enrollment.course_offering_id == Assignment.course_offering_id)
        .where(Assignment.id == assignment_id, Enrollment.student_id == profile.id)
    )
    if not row:
        raise HTTPException(status_code=404, detail="Assignment not found")
    submission = db.scalar(
        select(AssignmentSubmission).where(
            AssignmentSubmission.assignment_id == row.id, AssignmentSubmission.student_id == profile.id
        )
    )
    return envelope(
        {
            "id": str(row.id),
            "title": row.title,
            "instructions": row.instructions,
            "course": row.offering.course.name,
            "due_at": row.due_at.isoformat(),
            "max_marks": str(row.max_marks),
            "submission": {
                "body": submission.body,
                "status": submission.status,
                "marks": str(submission.marks) if submission.marks is not None else None,
                "feedback": submission.feedback,
            }
            if submission
            else None,
        }
    )


@router.post("/assignments/{assignment_id}/submissions")
def submit_assignment(
    assignment_id: UUID,
    payload: SubmissionIn,
    profile: StudentProfile = Depends(require_student),
    db: Session = Depends(get_db),
):
    row = db.scalar(
        select(Assignment)
        .join(Enrollment, Enrollment.course_offering_id == Assignment.course_offering_id)
        .where(Assignment.id == assignment_id, Enrollment.student_id == profile.id)
    )
    if not row:
        raise HTTPException(status_code=404, detail="Assignment not found")
    if row.status != "published":
        raise HTTPException(status_code=409, detail="Assignment is closed")
    submission = db.scalar(
        select(AssignmentSubmission).where(
            AssignmentSubmission.assignment_id == row.id, AssignmentSubmission.student_id == profile.id
        )
    )
    now = datetime.now(UTC)
    status = "late" if now > row.due_at else "submitted"
    if submission:
        submission.body = payload.body
        submission.submitted_at = now
        submission.status = status
    else:
        db.add(
            AssignmentSubmission(
                assignment_id=row.id,
                student_id=profile.id,
                body=payload.body,
                submitted_at=now,
                status=status,
            )
        )
    db.commit()
    return envelope({"status": status})


@router.get("/examinations")
def examinations(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(ExaminationSubject)
        .options(selectinload(ExaminationSubject.examination), selectinload(ExaminationSubject.offering).selectinload(CourseOffering.course))
        .join(Enrollment, Enrollment.course_offering_id == ExaminationSubject.course_offering_id)
        .where(Enrollment.student_id == profile.id)
        .order_by(ExaminationSubject.exam_date)
    ).all()
    return envelope(
        [
            {
                "id": str(row.id),
                "exam": row.examination.name,
                "course": row.offering.course.name,
                "exam_date": row.exam_date.isoformat(),
                "max_marks": str(row.max_marks),
                "is_demo": row.examination.is_demo,
            }
            for row in rows
        ]
    )


@router.get("/results")
def results(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(select(Result).where(Result.student_id == profile.id, Result.status == "published")).all()
    return envelope(
        [{"id": str(row.id), "sgpa": str(row.sgpa), "cgpa": str(row.cgpa), "status": row.status} for row in rows]
    )


@router.get("/fees")
def fees(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(select(Invoice).where(Invoice.student_id == profile.id).order_by(Invoice.issue_date.desc())).all()
    return envelope(
        [
            {
                "id": str(row.id),
                "invoice_number": row.invoice_number,
                "total_amount": str(row.total_amount),
                "amount_paid": str(row.amount_paid),
                "due_date": row.due_date.isoformat(),
                "status": row.status,
                "is_demo": row.is_demo,
            }
            for row in rows
        ]
    )


@router.get("/library")
def library(q: str | None = None, db: Session = Depends(get_db), profile: StudentProfile = Depends(require_student)):
    stmt = select(LibraryBook).where(LibraryBook.deleted_at.is_(None))
    if q:
        stmt = stmt.where(LibraryBook.title.ilike(f"%{q}%"))
    books = db.scalars(stmt.order_by(LibraryBook.title)).all()
    issues = db.scalars(
        select(BookIssue).options(selectinload(BookIssue.book)).where(BookIssue.student_id == profile.id)
    ).all()
    return envelope(
        {
            "books": [
                {
                    "id": str(book.id),
                    "title": book.title,
                    "authors": book.authors,
                    "copies_available": book.copies_available,
                    "is_demo": book.is_demo,
                }
                for book in books
            ],
            "issues": [
                {
                    "id": str(issue.id),
                    "title": issue.book.title,
                    "due_at": issue.due_at.isoformat(),
                    "status": issue.status,
                }
                for issue in issues
            ],
        }
    )


@router.get("/notifications")
def notifications(user: User = Depends(get_current_user), profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(NotificationRecipient)
        .options(selectinload(NotificationRecipient.notification))
        .where(NotificationRecipient.user_id == user.id)
    ).all()
    return envelope(
        [
            {
                "id": str(row.notification_id),
                "title": row.notification.title,
                "body": row.notification.body,
                "read": row.read_at is not None,
            }
            for row in rows
        ]
    )


@router.post("/notifications/{notification_id}/read")
def read_notification(
    notification_id: UUID,
    user: User = Depends(get_current_user),
    profile: StudentProfile = Depends(require_student),
    db: Session = Depends(get_db),
):
    row = db.get(NotificationRecipient, (notification_id, user.id))
    if not row:
        raise HTTPException(status_code=404, detail="Notification not found")
    row.read_at = datetime.now(UTC)
    db.commit()
    return envelope({"read": True})


@router.get("/support")
def list_tickets(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(select(SupportTicket).where(SupportTicket.student_id == profile.id).order_by(SupportTicket.created_at.desc())).all()
    return envelope([{"id": str(row.id), "subject": row.subject, "body": row.body, "status": row.status} for row in rows])


@router.post("/support")
def create_ticket(payload: TicketIn, profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    ticket = SupportTicket(student_id=profile.id, subject=payload.subject, body=payload.body, status="open")
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return envelope({"id": str(ticket.id), "status": ticket.status})


@router.get("/documents")
def list_documents(profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(DocumentRequest).where(DocumentRequest.student_id == profile.id).order_by(DocumentRequest.created_at.desc())
    ).all()
    return envelope(
        [
            {
                "id": str(row.id),
                "document_type": row.document_type,
                "purpose": row.purpose,
                "status": row.status,
            }
            for row in rows
        ]
    )


@router.post("/documents")
def create_document(payload: DocumentIn, profile: StudentProfile = Depends(require_student), db: Session = Depends(get_db)):
    allowed = {"bonafide", "transcript", "id_card", "other"}
    if payload.document_type not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported document type")
    row = DocumentRequest(
        student_id=profile.id,
        document_type=payload.document_type,
        purpose=payload.purpose,
        status="requested",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return envelope({"id": str(row.id), "status": row.status})
