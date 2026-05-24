def test_create_job(client, hr_headers):
    response = client.post(
        "/api/jobs",
        json={
            "title": "Data Scientist",
            "description": "Analyze data",
            "department": "Data",
            "location": "NYC",
            "employment_type": "full_time",
        },
        headers=hr_headers,
    )
    assert response.status_code == 201
    assert response.json()["title"] == "Data Scientist"


def test_create_job_unauthorized(client, candidate_headers):
    response = client.post(
        "/api/jobs",
        json={
            "title": "Test Job",
            "description": "Desc",
            "department": "Dept",
            "location": "Loc",
            "employment_type": "full_time",
        },
        headers=candidate_headers,
    )
    assert response.status_code == 403


def test_list_jobs_hr(client, hr_headers, sample_job):
    response = client.get("/api/jobs", headers=hr_headers)
    assert response.status_code == 200
    jobs = response.json()
    assert len(jobs) >= 1
    assert jobs[0]["title"] == "Software Engineer"


def test_list_jobs_candidate(client, candidate_headers, sample_job):
    response = client.get("/api/jobs", headers=candidate_headers)
    assert response.status_code == 200
    jobs = response.json()
    assert len(jobs) >= 1
    assert all(j["status"] == "open" for j in jobs)


def test_get_job(client, hr_headers, sample_job):
    response = client.get(f"/api/jobs/{sample_job['id']}", headers=hr_headers)
    assert response.status_code == 200
    assert response.json()["title"] == "Software Engineer"


def test_update_job(client, hr_headers, sample_job):
    response = client.put(
        f"/api/jobs/{sample_job['id']}",
        json={"title": "Senior Engineer", "status": "closed"},
        headers=hr_headers,
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Senior Engineer"
    assert response.json()["status"] == "closed"


def test_delete_job(client, hr_headers, sample_job):
    response = client.delete(f"/api/jobs/{sample_job['id']}", headers=hr_headers)
    assert response.status_code == 204


def test_delete_job_unauthorized(client, candidate_headers, sample_job):
    response = client.delete(f"/api/jobs/{sample_job['id']}", headers=candidate_headers)
    assert response.status_code == 403


def test_search_jobs(client, candidate_headers, sample_job):
    response = client.get("/api/jobs?search=Engineer", headers=candidate_headers)
    assert response.status_code == 200
    assert len(response.json()) >= 1

    response = client.get("/api/jobs?search=Nonexistent", headers=candidate_headers)
    assert response.status_code == 200
    assert len(response.json()) == 0
