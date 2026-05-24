import uuid
from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class EmploymentType(str, Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    INTERNSHIP = "internship"


class JobStatus(str, Enum):
    OPEN = "open"
    CLOSED = "closed"
    DRAFT = "draft"


class JobCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    department: str = Field(min_length=1, max_length=100)
    location: str = Field(min_length=1, max_length=100)
    employment_type: EmploymentType
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    status: JobStatus = JobStatus.OPEN


class JobUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    description: str | None = None
    department: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=100)
    employment_type: EmploymentType | None = None
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    status: JobStatus | None = None


class JobResponse(BaseModel):
    id: uuid.UUID
    title: str
    description: str
    department: str
    location: str
    employment_type: EmploymentType
    salary_min: int | None
    salary_max: int | None
    status: JobStatus
    created_by: uuid.UUID
    creator_name: str | None = None
    application_count: int | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
