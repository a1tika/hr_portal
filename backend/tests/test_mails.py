def test_send_mass_mail_all_candidates(client, hr_headers, candidate_user):
    response = client.post(
        "/api/mails",
        json={
            "subject": "Welcome!",
            "body": "Thank you for registering.",
            "recipient_filter": "all_candidates",
        },
        headers=hr_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["recipient_count"] == 1
    assert data["recipients"][0]["email"] == "candidate@test.com"


def test_send_mass_mail_no_recipients(client, hr_headers, sample_job):
    response = client.post(
        "/api/mails",
        json={
            "subject": "Hello",
            "body": "Test",
            "recipient_filter": "job_applicants",
            "job_id": sample_job["id"],
        },
        headers=hr_headers,
    )
    assert response.status_code == 400


def test_send_mass_mail_candidate_forbidden(client, candidate_headers):
    response = client.post(
        "/api/mails",
        json={
            "subject": "Hack",
            "body": "Test",
            "recipient_filter": "all_candidates",
        },
        headers=candidate_headers,
    )
    assert response.status_code == 403


def test_list_mail_logs(client, hr_headers, candidate_user):
    client.post(
        "/api/mails",
        json={
            "subject": "Update",
            "body": "Status update for all.",
            "recipient_filter": "all_candidates",
        },
        headers=hr_headers,
    )

    response = client.get("/api/mails", headers=hr_headers)
    assert response.status_code == 200
    assert len(response.json()) >= 1
    assert response.json()[0]["subject"] == "Update"


def test_send_mail_by_status(client, hr_headers, candidate_headers, sample_job):
    client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )

    response = client.post(
        "/api/mails",
        json={
            "subject": "Application received",
            "body": "We received your application.",
            "recipient_filter": "by_status",
            "application_status": "applied",
        },
        headers=hr_headers,
    )
    assert response.status_code == 201
    assert response.json()["recipient_count"] == 1
