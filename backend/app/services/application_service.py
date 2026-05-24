import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.application import Application
from app.models.job import Job
from app.models.user import User
from app.schemas.application import ApplicationCreate, ApplicationResponse, ApplicationStatus


def _app_to_response(app: Application) -> ApplicationResponse:
    return ApplicationResponse(
        id=app.id,
        job_id=app.job_id,
        candidate_id=app.candidate_id,
        resume_url=app.resume_url,
        cover_letter=app.cover_letter,
        status=app.status,
        applied_at=app.applied_at,
        updated_at=app.updated_at,
        job_title=app.job.title if app.job else None,
        job_department=app.job.department if app.job else None,
        job_location=app.job.location if app.job else None,
        candidate_name=app.candidate.full_name if app.candidate else None,
        candidate_email=app.candidate.email if app.candidate else None,
    )


def apply_to_job(db: Session, payload: ApplicationCreate, candidate: User) -> ApplicationResponse:
    job = db.query(Job).filter(Job.id == payload.job_id, Job.status == "open").first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found or not open")

    existing = (
        db.query(Application)
        .filter(Application.job_id == payload.job_id, Application.candidate_id == candidate.id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already applied to this job")

    application = Application(
        job_id=payload.job_id,
        candidate_id=candidate.id,
        cover_letter=payload.cover_letter,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    application = _load_application(db, application.id)
    return _app_to_response(application)


def list_applications(
    db: Session,
    current_user: User,
    job_id: uuid.UUID | None = None,
    status_filter: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[ApplicationResponse], int]:
    query = db.query(Application).options(joinedload(Application.job), joinedload(Application.candidate))

    if current_user.role == "candidate":
        query = query.filter(Application.candidate_id == current_user.id)

    if job_id:
        query = query.filter(Application.job_id == job_id)

    if status_filter:
        query = query.filter(Application.status == status_filter)

    total = query.count()
    applications = query.order_by(Application.applied_at.desc()).offset(skip).limit(limit).all()
    return [_app_to_response(app) for app in applications], total


def get_application(db: Session, application_id: uuid.UUID, current_user: User) -> ApplicationResponse:
    application = _load_application(db, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    if current_user.role == "candidate" and application.candidate_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return _app_to_response(application)


def update_application_status(
    db: Session, application_id: uuid.UUID, new_status: ApplicationStatus, hr_user: User
) -> ApplicationResponse:
    application = _load_application(db, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    application.status = new_status.value
    db.commit()
    db.refresh(application)

    application = _load_application(db, application.id)
    return _app_to_response(application)


def _load_application(db: Session, application_id: uuid.UUID) -> Application | None:
    return (
        db.query(Application)
        .options(joinedload(Application.job), joinedload(Application.candidate))
        .filter(Application.id == application_id)
        .first()
    )
