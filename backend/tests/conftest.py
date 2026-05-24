import os

os.environ["TESTING"] = "1"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, StaticPool
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app

SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def hr_user(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "hr@test.com",
            "password": "Test@1234",
            "full_name": "HR Manager",
            "role": "hr",
        },
    )
    return response.json()


@pytest.fixture
def candidate_user(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "candidate@test.com",
            "password": "Test@1234",
            "full_name": "Test Candidate",
            "role": "candidate",
        },
    )
    return response.json()


@pytest.fixture
def hr_headers(hr_user):
    return {"Authorization": f"Bearer {hr_user['access_token']}"}


@pytest.fixture
def candidate_headers(candidate_user):
    return {"Authorization": f"Bearer {candidate_user['access_token']}"}


@pytest.fixture
def sample_job(client, hr_headers):
    response = client.post(
        "/api/jobs",
        json={
            "title": "Software Engineer",
            "description": "Build stuff",
            "department": "Engineering",
            "location": "Remote",
            "employment_type": "full_time",
            "salary_min": 100000,
            "salary_max": 150000,
        },
        headers=hr_headers,
    )
    return response.json()
