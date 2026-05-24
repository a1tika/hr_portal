import uuid
from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class ApplicationStatus(str, Enum):
    APPLIED = "applied"
    REVIEWING = "reviewing"
    SHORTLISTED = "shortlisted"
    REJECTED = "rejected"
    HIRED = "hired"


class ApplicationCreate(BaseModel):
    job_id: uuid.UUID
    cover_letter: str | None = Field(default=None)


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationResponse(BaseModel):
    id: uuid.UUID
    job_id: uuid.UUID
    candidate_id: uuid.UUID
    resume_url: str | None
    cover_letter: str | None
    status: ApplicationStatus
    applied_at: datetime
    updated_at: datetime
    job_title: str | None = None
    job_department: str | None = None
    job_location: str | None = None
    candidate_name: str | None = None
    candidate_email: str | None = None

    model_config = {"from_attributes": True}
