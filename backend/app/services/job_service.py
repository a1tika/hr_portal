import uuid

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.job import Job
from app.models.user import User
from app.schemas.job import JobCreate, JobUpdate, JobResponse


def _job_to_response(job: Job, application_count: int = 0) -> JobResponse:
    return JobResponse(
        id=job.id,
        title=job.title,
        description=job.description,
        department=job.department,
        location=job.location,
        employment_type=job.employment_type,
        salary_min=job.salary_min,
        salary_max=job.salary_max,
        status=job.status,
        created_by=job.created_by,
        creator_name=job.creator.full_name if job.creator else None,
        application_count=application_count,
        created_at=job.created_at,
        updated_at=job.updated_at,
    )


def list_jobs(
    db: Session,
    current_user: User,
    status_filter: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[JobResponse], int]:
    query = db.query(Job, func.count(Application.id).label("app_count")).outerjoin(Application).group_by(Job.id)

    if current_user.role == "candidate":
        query = query.filter(Job.status == "open")
    else:
        query = query.filter(Job.created_by == current_user.id)

    if status_filter:
        query = query.filter(Job.status == status_filter)

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            (Job.title.ilike(pattern)) | (Job.department.ilike(pattern)) | (Job.location.ilike(pattern))
        )

    total = query.count()
    results = query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()
    return [_job_to_response(job, count) for job, count in results], total


def get_job(db: Session, job_id: uuid.UUID, current_user: User) -> JobResponse:
    result = (
        db.query(Job, func.count(Application.id).label("app_count"))
        .outerjoin(Application)
        .filter(Job.id == job_id)
        .group_by(Job.id)
        .first()
    )
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    job, count = result
    if current_user.role == "candidate" and job.status != "open":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    return _job_to_response(job, count)


def create_job(db: Session, payload: JobCreate, hr_user: User) -> JobResponse:
    job = Job(**payload.model_dump(), created_by=hr_user.id)
    db.add(job)
    db.commit()
    db.refresh(job)
    return _job_to_response(job)


def update_job(db: Session, job_id: uuid.UUID, payload: JobUpdate, hr_user: User) -> JobResponse:
    job = db.query(Job).filter(Job.id == job_id, Job.created_by == hr_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    count = db.query(func.count(Application.id)).filter(Application.job_id == job.id).scalar()
    return _job_to_response(job, count)


def delete_job(db: Session, job_id: uuid.UUID, hr_user: User) -> None:
    job = db.query(Job).filter(Job.id == job_id, Job.created_by == hr_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    db.delete(job)
    db.commit()
