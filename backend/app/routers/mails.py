from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_hr
from app.models.mail import MailLog
from app.models.user import User
from app.schemas.mail import MailSend, MailSendResponse, MailLogResponse, MailRecipient
from app.services.mail_service import get_recipients, send_emails

router = APIRouter(prefix="/api/mails", tags=["mails"])


@router.post("", response_model=MailSendResponse, status_code=status.HTTP_201_CREATED)
def send_mass_mail(
    payload: MailSend,
    db: Session = Depends(get_db),
    hr_user: User = Depends(require_hr),
):
    recipients = get_recipients(
        db,
        payload.recipient_filter.value,
        str(payload.job_id) if payload.job_id else None,
        payload.application_status,
    )

    if not recipients:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No recipients found for the given filter")

    sent_count = send_emails(recipients, payload.subject, payload.body)

    mail_log = MailLog(
        subject=payload.subject,
        body=payload.body,
        recipient_count=sent_count,
        recipient_filter=payload.recipient_filter.value,
        job_id=payload.job_id,
        sent_by=hr_user.id,
    )
    db.add(mail_log)
    db.commit()
    db.refresh(mail_log)

    return MailSendResponse(
        id=mail_log.id,
        subject=mail_log.subject,
        body=mail_log.body,
        recipient_count=sent_count,
        recipient_filter=mail_log.recipient_filter,
        recipients=[MailRecipient(email=u.email, full_name=u.full_name) for u in recipients],
        sent_at=mail_log.sent_at,
    )


@router.get("", response_model=list[MailLogResponse])
def list_mail_logs(
    db: Session = Depends(get_db),
    hr_user: User = Depends(require_hr),
):
    logs = (
        db.query(MailLog)
        .filter(MailLog.sent_by == hr_user.id)
        .order_by(MailLog.sent_at.desc())
        .all()
    )
    return [
        MailLogResponse(
            id=log.id,
            subject=log.subject,
            body=log.body,
            recipient_count=log.recipient_count,
            recipient_filter=log.recipient_filter,
            job_id=log.job_id,
            job_title=log.job.title if log.job else None,
            sent_by=log.sent_by,
            sender_name=log.sender.full_name if log.sender else None,
            sent_at=log.sent_at,
        )
        for log in logs
    ]
