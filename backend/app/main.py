from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import BackgroundTasks, Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import EmailStr
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.checks import run_check
from app.config import settings
from app.database import Base, engine, get_db
from app.models import Assignment, CheckRun, Course, Enrollment, SimilarityPair, Submission, User
from app.schemas import (
    AssignmentIn,
    AssignmentOut,
    CheckIn,
    CheckOut,
    CourseIn,
    CourseOut,
    LoginIn,
    PairOut,
    StudentCreate,
    SubmissionOut,
    TokenOut,
    UserOut,
)
from app.security import create_access_token, decode_access_token, hash_password, verify_password
from app.storage import delete_pdf, download_pdf, upload_pdf

Base.metadata.create_all(bind=engine)
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="CopyCheck API for classes, PDF submissions, and MPI similarity checks.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

Db = Annotated[Session, Depends(get_db)]
bearer = HTTPBearer(auto_error=False)


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)], db: Db
) -> User:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Authentication required", headers={"WWW-Authenticate": "Bearer"})
    try:
        claims = decode_access_token(credentials.credentials)
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired access token", headers={"WWW-Authenticate": "Bearer"}) from exc
    user = db.get(User, claims["sub"])
    if user is None or not user.active or user.role != claims["role"]:
        raise HTTPException(status_code=401, detail="Account is unavailable")
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_role(user: User, role: str) -> None:
    if user.role != role:
        raise HTTPException(status_code=403, detail=f"This action requires the {role} role")


def owned_course(db: Session, course_id: str, teacher_id: str) -> Course:
    course = db.scalar(select(Course).where(Course.id == course_id, Course.teacher_id == teacher_id))
    if course is None:
        raise HTTPException(status_code=404, detail="Class not found")
    return course


def accessible_course(db: Session, course_id: str, user: User) -> Course:
    course = db.get(Course, course_id)
    if course is None or not course.active:
        raise HTTPException(status_code=404, detail="Class not found")
    if user.role == "teacher" and course.teacher_id == user.id:
        return course
    enrolled = db.scalar(select(Enrollment.id).where(Enrollment.course_id == course_id, Enrollment.student_id == user.id))
    if enrolled is None:
        raise HTTPException(status_code=403, detail="You do not have access to this class")
    return course


def accessible_assignment(db: Session, assignment_id: str, user: User) -> Assignment:
    assignment = db.get(Assignment, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    accessible_course(db, assignment.course_id, user)
    return assignment


def is_teacher_owner(db: Session, assignment: Assignment, user: User) -> bool:
    course = db.get(Course, assignment.course_id)
    return user.role == "teacher" and course is not None and course.teacher_id == user.id


@app.get("/api/v1/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "copycheck-api"}


@app.post("/api/v1/auth/login", response_model=TokenOut, tags=["authentication"])
def login(payload: LoginIn, db: Db) -> TokenOut:
    email = str(payload.email).strip().casefold()
    user = db.scalar(select(User).where(User.email == email))
    if user is None or not user.active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return TokenOut(access_token=create_access_token(user.id, user.role), user=UserOut.model_validate(user))


@app.get("/api/v1/auth/me", response_model=UserOut, tags=["authentication"])
def me(user: CurrentUser) -> User:
    return user


@app.get("/api/v1/courses", response_model=list[CourseOut], tags=["classes"])
def list_courses(user: CurrentUser, db: Db) -> list[Course]:
    if user.role == "teacher":
        query = select(Course).where(Course.teacher_id == user.id, Course.active.is_(True)).order_by(Course.code)
    else:
        query = select(Course).join(Enrollment, Enrollment.course_id == Course.id).where(Enrollment.student_id == user.id, Course.active.is_(True)).order_by(Course.code)
    return list(db.scalars(query).all())


@app.post("/api/v1/courses", response_model=CourseOut, status_code=201, tags=["classes"])
def create_course(payload: CourseIn, user: CurrentUser, db: Db) -> Course:
    require_role(user, "teacher")
    course = Course(teacher_id=user.id, code=payload.code.strip().upper(), name=payload.name.strip())
    db.add(course)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="You already have a class with this code") from exc
    db.refresh(course)
    return course


@app.get("/api/v1/courses/{course_id}", response_model=CourseOut, tags=["classes"])
def get_course(course_id: str, user: CurrentUser, db: Db) -> Course:
    return accessible_course(db, course_id, user)


@app.delete("/api/v1/courses/{course_id}", status_code=204, tags=["classes"])
def archive_course(course_id: str, user: CurrentUser, db: Db) -> None:
    require_role(user, "teacher")
    course = owned_course(db, course_id, user.id)
    course.active = False
    db.commit()


@app.delete("/api/v1/courses/{course_id}/students/{student_id}", status_code=204, tags=["classes"])
def remove_student(course_id: str, student_id: str, user: CurrentUser, db: Db) -> None:
    require_role(user, "teacher")
    owned_course(db, course_id, user.id)
    enrollment = db.scalar(select(Enrollment).where(Enrollment.course_id == course_id, Enrollment.student_id == student_id))
    if enrollment is None:
        raise HTTPException(status_code=404, detail="Student is not enrolled in this class")
    db.delete(enrollment)
    db.commit()


@app.post("/api/v1/courses/{course_id}/students", response_model=UserOut, status_code=201, tags=["classes"])
def add_student(course_id: str, payload: StudentCreate, user: CurrentUser, db: Db) -> User:
    require_role(user, "teacher")
    owned_course(db, course_id, user.id)
    email = str(payload.email).strip().casefold()
    if db.scalar(select(User.id).where(User.email == email)) is not None:
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    student = User(email=email, full_name=payload.full_name.strip(), student_number=payload.student_number.strip().upper(), password_hash=hash_password(payload.temporary_password), role="student")
    db.add(student)
    db.flush()
    db.add(Enrollment(course_id=course_id, student_id=student.id))
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Could not create this student account") from exc
    db.refresh(student)
    return student


@app.get("/api/v1/courses/{course_id}/students", response_model=list[UserOut], tags=["classes"])
def list_students(course_id: str, user: CurrentUser, db: Db) -> list[User]:
    require_role(user, "teacher")
    owned_course(db, course_id, user.id)
    query = select(User).join(Enrollment, Enrollment.student_id == User.id).where(Enrollment.course_id == course_id).order_by(User.full_name)
    return list(db.scalars(query).all())


@app.get("/api/v1/assignments", response_model=list[AssignmentOut], tags=["assignments"])
def list_assignments(user: CurrentUser, db: Db) -> list[Assignment]:
    query = select(Assignment).join(Course, Assignment.course_id == Course.id)
    if user.role == "teacher":
        query = query.where(Course.teacher_id == user.id)
    else:
        query = query.join(Enrollment, Enrollment.course_id == Course.id).where(Enrollment.student_id == user.id)
    return list(db.scalars(query.order_by(Assignment.due_at)).all())


@app.post("/api/v1/assignments", response_model=AssignmentOut, status_code=201, tags=["assignments"])
def create_assignment(payload: AssignmentIn, user: CurrentUser, db: Db) -> Assignment:
    require_role(user, "teacher")
    owned_course(db, payload.course_id, user.id)
    due_at = payload.due_at if payload.due_at.tzinfo else payload.due_at.replace(tzinfo=timezone.utc)
    if due_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=422, detail="Due date and time must be in the future")
    assignment = Assignment(
        course_id=payload.course_id,
        title=payload.title.strip(),
        instructions=payload.instructions.strip(),
        due_at=due_at,
        max_file_size_mb=payload.max_file_size_mb,
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment


@app.get("/api/v1/assignments/{assignment_id}", response_model=AssignmentOut, tags=["assignments"])
def get_assignment(assignment_id: str, user: CurrentUser, db: Db) -> Assignment:
    return accessible_assignment(db, assignment_id, user)


@app.get("/api/v1/courses/{course_id}/assignments", response_model=list[AssignmentOut], tags=["assignments"])
def list_course_assignments(course_id: str, user: CurrentUser, db: Db) -> list[Assignment]:
    accessible_course(db, course_id, user)
    return list(db.scalars(select(Assignment).where(Assignment.course_id == course_id).order_by(Assignment.due_at)).all())


@app.patch("/api/v1/assignments/{assignment_id}/status", response_model=AssignmentOut, tags=["assignments"])
def set_assignment_status(assignment_id: str, status_value: str, user: CurrentUser, db: Db) -> Assignment:
    assignment = accessible_assignment(db, assignment_id, user)
    if not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can change assignment status")
    if status_value not in {"open", "closed"}:
        raise HTTPException(status_code=422, detail="Status must be 'open' or 'closed'")
    assignment.status = status_value
    db.commit()
    db.refresh(assignment)
    return assignment


@app.post("/api/v1/assignments/{assignment_id}/submissions", response_model=SubmissionOut, status_code=201, tags=["submissions"])
async def submit_pdf(
    assignment_id: str,
    user: CurrentUser,
    db: Db,
    file: Annotated[UploadFile, File(description="A PDF document")],
) -> Submission:
    require_role(user, "student")
    assignment = accessible_assignment(db, assignment_id, user)
    if assignment.status != "open":
        raise HTTPException(status_code=409, detail="This assignment is closed")
    now = datetime.now(timezone.utc)
    due_at = assignment.due_at if assignment.due_at.tzinfo else assignment.due_at.replace(tzinfo=timezone.utc)
    if now > due_at:
        raise HTTPException(status_code=409, detail="The submission deadline has passed")

    safe_name = Path(file.filename or "submission.pdf").name
    if Path(safe_name).suffix.casefold() != ".pdf":
        raise HTTPException(status_code=415, detail="Only PDF files are accepted")
    limit = min(settings.max_upload_mb, assignment.max_file_size_mb) * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(status_code=413, detail=f"PDF exceeds the {limit // (1024 * 1024)} MB limit")
    if not data.startswith(b"%PDF-"):
        raise HTTPException(status_code=415, detail="The uploaded file is not a valid PDF")

    try:
        from io import BytesIO
        from pypdf import PdfReader

        reader = PdfReader(BytesIO(data), strict=False)
        if reader.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported")
        extracted = "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not read this PDF: {exc}") from exc
    extracted = extracted[:500_000].strip()
    if not extracted:
        raise HTTPException(status_code=422, detail="No selectable text was found in this PDF")

    submission = db.scalar(select(Submission).where(Submission.assignment_id == assignment_id, Submission.student_id == user.id))
    new_key = upload_pdf(assignment_id, user.id, data)
    old_key = submission.storage_path if submission is not None else ""
    if submission is None:
        submission = Submission(assignment_id=assignment_id, student_id=user.id, file_name=safe_name, storage_path=new_key, extracted_text=extracted)
        db.add(submission)
    else:
        submission.file_name = safe_name
        submission.storage_path = new_key
        submission.extracted_text = extracted
        submission.submitted_at = now
    try:
        db.commit()
    except Exception:
        db.rollback()
        delete_pdf(new_key)
        raise
    if old_key:
        delete_pdf(old_key)
    db.refresh(submission)
    return submission


@app.get("/api/v1/assignments/{assignment_id}/submissions", response_model=list[SubmissionOut], tags=["submissions"])
def list_submissions(assignment_id: str, user: CurrentUser, db: Db) -> list[Submission]:
    assignment = accessible_assignment(db, assignment_id, user)
    if not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can view all submissions")
    query = select(Submission).where(Submission.assignment_id == assignment_id).order_by(Submission.submitted_at)
    return list(db.scalars(query).all())


@app.get("/api/v1/assignments/{assignment_id}/my-submission", response_model=SubmissionOut | None, tags=["submissions"])
def get_my_submission(assignment_id: str, user: CurrentUser, db: Db) -> Submission | None:
    require_role(user, "student")
    accessible_assignment(db, assignment_id, user)
    return db.scalar(select(Submission).where(Submission.assignment_id == assignment_id, Submission.student_id == user.id))


@app.get("/api/v1/submissions/{submission_id}/file", tags=["submissions"])
def download_submission(submission_id: str, user: CurrentUser, db: Db) -> Response:
    submission = db.get(Submission, submission_id)
    if submission is None:
        raise HTTPException(status_code=404, detail="Submission not found")
    assignment = db.get(Assignment, submission.assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    if user.id != submission.student_id and not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="You cannot access this submission")
    try:
        content = download_pdf(submission.storage_path)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Stored PDF is unavailable")
    from urllib.parse import quote

    filename = Path(submission.file_name).name
    return Response(
        content=content,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"},
    )


@app.post("/api/v1/assignments/{assignment_id}/checks", response_model=CheckOut, status_code=202, tags=["originality checks"])
def start_check(
    assignment_id: str,
    payload: CheckIn,
    background_tasks: BackgroundTasks,
    user: CurrentUser,
    db: Db,
) -> CheckRun:
    assignment = accessible_assignment(db, assignment_id, user)
    if not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can start a check")
    if payload.process_count > settings.max_mpi_processes:
        raise HTTPException(status_code=422, detail=f"At most {settings.max_mpi_processes} MPI processes are allowed")
    submissions = db.scalars(select(Submission.id).where(Submission.assignment_id == assignment_id).limit(2)).all()
    if len(submissions) < 2:
        raise HTTPException(status_code=409, detail="At least two PDF submissions are required")
    run = CheckRun(
        assignment_id=assignment_id,
        started_by=user.id,
        process_count=payload.process_count,
        threshold=payload.threshold,
        status="queued",
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    background_tasks.add_task(run_check, run.id)
    return run


@app.get("/api/v1/checks/{run_id}", response_model=CheckOut, tags=["originality checks"])
def get_check(run_id: str, user: CurrentUser, db: Db) -> CheckRun:
    run = db.get(CheckRun, run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Check run not found")
    assignment = db.get(Assignment, run.assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    if not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can view this check")
    return run


@app.get("/api/v1/assignments/{assignment_id}/checks", response_model=list[CheckOut], tags=["originality checks"])
def list_checks(assignment_id: str, user: CurrentUser, db: Db) -> list[CheckRun]:
    assignment = accessible_assignment(db, assignment_id, user)
    if not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can view check history")
    return list(db.scalars(select(CheckRun).where(CheckRun.assignment_id == assignment_id).order_by(CheckRun.created_at.desc())).all())


@app.get("/api/v1/checks/{run_id}/pairs", response_model=list[PairOut], tags=["originality checks"])
def get_pairs(run_id: str, user: CurrentUser, db: Db) -> list[PairOut]:
    run = db.get(CheckRun, run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Check run not found")
    assignment = db.get(Assignment, run.assignment_id)
    if assignment is None or not is_teacher_owner(db, assignment, user):
        raise HTTPException(status_code=403, detail="Only the class teacher can view comparison pairs")
    # Explicit aliases keep both sides of the pair distinct in SQL.
    from sqlalchemy.orm import aliased

    student_a, student_b = aliased(User), aliased(User)
    submission_a, submission_b = aliased(Submission), aliased(Submission)
    query = (
        select(SimilarityPair, student_a, submission_a, student_b, submission_b)
        .join(submission_a, submission_a.id == SimilarityPair.submission_a_id)
        .join(student_a, student_a.id == submission_a.student_id)
        .join(submission_b, submission_b.id == SimilarityPair.submission_b_id)
        .join(student_b, student_b.id == submission_b.student_id)
        .where(SimilarityPair.run_id == run_id)
        .order_by(SimilarityPair.score.desc())
    )
    return [
        PairOut(
            id=pair.id,
            submission_a_id=left.id,
            student_a_name=left_user.full_name,
            file_a=left.file_name,
            submission_b_id=right.id,
            student_b_name=right_user.full_name,
            file_b=right.file_name,
            score=pair.score,
            flagged=pair.flagged,
        )
        for pair, left_user, left, right_user, right in db.execute(query).all()
    ]


@app.get("/api/v1/results/me", tags=["results"])
def my_results(user: CurrentUser, db: Db) -> list[dict[str, object]]:
    require_role(user, "student")
    own_submissions = db.scalars(select(Submission).where(Submission.student_id == user.id)).all()
    results: list[dict[str, object]] = []
    for submission in own_submissions:
        assignment = db.get(Assignment, submission.assignment_id)
        if assignment is None:
            continue
        latest = db.scalar(
            select(CheckRun).where(CheckRun.assignment_id == assignment.id, CheckRun.status == "completed").order_by(CheckRun.completed_at.desc()).limit(1)
        )
        pair = None
        if latest:
            pair = db.scalar(
                select(SimilarityPair)
                .where(
                    SimilarityPair.run_id == latest.id,
                    (SimilarityPair.submission_a_id == submission.id) | (SimilarityPair.submission_b_id == submission.id),
                )
                .order_by(SimilarityPair.score.desc())
                .limit(1)
            )
        results.append(
            {
                "assignment_id": assignment.id,
                "title": assignment.title,
                "submitted_at": submission.submitted_at,
                "status": "pending" if latest is None else "checked",
                "highest_similarity": pair.score if pair else (0 if latest else None),
            }
        )
    return results


