import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, require_hr
from app.models.user import User
from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.services import job_service

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.get("", response_model=list[JobResponse])
def list_jobs(
    status_filter: str | None = Query(None, alias="status"),
    search: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs, _ = job_service.list_jobs(db, current_user, status_filter, search, skip, limit)
    return jobs


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return job_service.get_job(db, job_id, current_user)


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreate, db: Session = Depends(get_db), hr_user: User = Depends(require_hr)):
    return job_service.create_job(db, payload, hr_user)


@router.put("/{job_id}", response_model=JobResponse)
def update_job(job_id: uuid.UUID, payload: JobUpdate, db: Session = Depends(get_db), hr_user: User = Depends(require_hr)):
    return job_service.update_job(db, job_id, payload, hr_user)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: uuid.UUID, db: Session = Depends(get_db), hr_user: User = Depends(require_hr)):
    job_service.delete_job(db, job_id, hr_user)
