import uuid
from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class RecipientFilter(str, Enum):
    ALL_CANDIDATES = "all_candidates"
    JOB_APPLICANTS = "job_applicants"
    BY_STATUS = "by_status"


class MailSend(BaseModel):
    subject: str = Field(min_length=1, max_length=300)
    body: str = Field(min_length=1)
    recipient_filter: RecipientFilter
    job_id: uuid.UUID | None = None
    application_status: str | None = None


class MailRecipient(BaseModel):
    email: str
    full_name: str


class MailSendResponse(BaseModel):
    id: uuid.UUID
    subject: str
    body: str
    recipient_count: int
    recipient_filter: str
    recipients: list[MailRecipient]
    sent_at: datetime

    model_config = {"from_attributes": True}


class MailLogResponse(BaseModel):
    id: uuid.UUID
    subject: str
    body: str
    recipient_count: int
    recipient_filter: str
    job_id: uuid.UUID | None
    job_title: str | None = None
    sent_by: uuid.UUID
    sender_name: str | None = None
    sent_at: datetime

    model_config = {"from_attributes": True}
