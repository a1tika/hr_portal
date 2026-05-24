def test_register_hr(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "newhr@test.com",
            "password": "Pass@1234",
            "full_name": "New HR",
            "role": "hr",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "newhr@test.com"
    assert data["user"]["role"] == "hr"
    assert "access_token" in data


def test_register_candidate(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "newcandidate@test.com",
            "password": "Pass@1234",
            "full_name": "New Candidate",
            "role": "candidate",
        },
    )
    assert response.status_code == 201
    assert response.json()["user"]["role"] == "candidate"


def test_register_duplicate_email(client, hr_user):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "hr@test.com",
            "password": "Pass@1234",
            "full_name": "Another",
            "role": "hr",
        },
    )
    assert response.status_code == 409


def test_register_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "not-an-email",
            "password": "Pass@1234",
            "full_name": "Test",
            "role": "hr",
        },
    )
    assert response.status_code == 422


def test_register_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "short@test.com",
            "password": "12345",
            "full_name": "Test",
            "role": "hr",
        },
    )
    assert response.status_code == 422


def test_login_success(client, hr_user):
    response = client.post(
        "/api/auth/login",
        json={"email": "hr@test.com", "password": "Test@1234"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "hr@test.com"


def test_login_wrong_password(client, hr_user):
    response = client.post(
        "/api/auth/login",
        json={"email": "hr@test.com", "password": "WrongPass"},
    )
    assert response.status_code == 401


def test_login_nonexistent_user(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "nobody@test.com", "password": "Pass@1234"},
    )
    assert response.status_code == 401


def test_get_me(client, hr_user, hr_headers):
    response = client.get("/api/auth/me", headers=hr_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "hr@test.com"


def test_get_me_no_token(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 403
