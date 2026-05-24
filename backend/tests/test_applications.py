def test_apply_to_job(client, candidate_headers, sample_job):
    response = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"], "cover_letter": "I'm a great fit!"},
        headers=candidate_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["job_id"] == sample_job["id"]
    assert data["status"] == "applied"
    assert data["cover_letter"] == "I'm a great fit!"


def test_apply_duplicate(client, candidate_headers, sample_job):
    client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    response = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    assert response.status_code == 409


def test_apply_hr_forbidden(client, hr_headers, sample_job):
    response = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=hr_headers,
    )
    assert response.status_code == 403


def test_list_applications_candidate(client, candidate_headers, sample_job):
    client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    response = client.get("/api/applications", headers=candidate_headers)
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_list_applications_hr(client, hr_headers, candidate_headers, sample_job):
    client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    response = client.get("/api/applications", headers=hr_headers)
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_update_application_status(client, hr_headers, candidate_headers, sample_job):
    apply_resp = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    app_id = apply_resp.json()["id"]

    response = client.patch(
        f"/api/applications/{app_id}/status",
        json={"status": "reviewing"},
        headers=hr_headers,
    )
    assert response.status_code == 200
    assert response.json()["status"] == "reviewing"


def test_update_status_candidate_forbidden(client, candidate_headers, sample_job):
    apply_resp = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    app_id = apply_resp.json()["id"]

    response = client.patch(
        f"/api/applications/{app_id}/status",
        json={"status": "reviewing"},
        headers=candidate_headers,
    )
    assert response.status_code == 403


def test_apply_to_closed_job(client, hr_headers, candidate_headers, sample_job):
    client.put(
        f"/api/jobs/{sample_job['id']}",
        json={"status": "closed"},
        headers=hr_headers,
    )
    response = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"]},
        headers=candidate_headers,
    )
    assert response.status_code == 404


def test_full_hiring_flow(client, hr_headers, candidate_headers, sample_job):
    apply_resp = client.post(
        "/api/applications",
        json={"job_id": sample_job["id"], "cover_letter": "Hire me!"},
        headers=candidate_headers,
    )
    app_id = apply_resp.json()["id"]
    assert apply_resp.json()["status"] == "applied"

    for status in ["reviewing", "shortlisted", "hired"]:
        resp = client.patch(
            f"/api/applications/{app_id}/status",
            json={"status": status},
            headers=hr_headers,
        )
        assert resp.status_code == 200
        assert resp.json()["status"] == status
