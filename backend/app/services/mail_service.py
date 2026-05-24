import logging
import uuid as uuid_mod

from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.job import Job
from app.models.user import User

logger = logging.getLogger(__name__)


def get_recipients(
    db: Session,
    recipient_filter: str,
    job_id: str | None = None,
    application_status: str | None = None,
) -> list[User]:
    if recipient_filter == "all_candidates":
        return db.query(User).filter(User.role == "candidate").all()

    parsed_job_id = uuid_mod.UUID(job_id) if job_id else None

    if recipient_filter == "job_applicants" and parsed_job_id:
        return (
            db.query(User)
            .join(Application, Application.candidate_id == User.id)
            .filter(Application.job_id == parsed_job_id)
            .all()
        )

    if recipient_filter == "by_status" and application_status:
        query = (
            db.query(User)
            .join(Application, Application.candidate_id == User.id)
            .filter(Application.status == application_status)
        )
        if parsed_job_id:
            query = query.filter(Application.job_id == parsed_job_id)
        return query.distinct().all()

    return []


def send_emails(recipients: list[User], subject: str, body: str) -> int:
    """Send emails to recipients. Uses console logging for demo purposes.
    Replace with real SMTP integration for production."""
    sent = 0
    for user in recipients:
        logger.info(f"EMAIL SENT -> To: {user.email}, Subject: {subject}")
        print(f"[MAIL] To: {user.email} | Subject: {subject} | Body: {body[:100]}...")
        sent += 1
    return sent
