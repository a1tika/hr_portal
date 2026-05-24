# HR Job Portal

A full-stack web application for managing job postings and candidate applications. HR users can create and manage job listings, review applicants, track hiring pipelines, and send mass emails to candidates. Candidates can browse open positions, submit applications, and monitor their application status.

## Architecture

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   Frontend   │       │   Backend    │       │  PostgreSQL  │
│  React + TS  │──────▶│   FastAPI    │──────▶│    16        │
│  (port 3000) │  API  │  (port 8000) │  SQL  │  (port 5432) │
│  Nginx proxy │       │   Uvicorn    │       │              │
└──────────────┘       └──────────────┘       └──────────────┘
```

- **Frontend** — React 18 with TypeScript, built with Vite, served via Nginx. Proxies `/api/*` requests to the backend.
- **Backend** — FastAPI (Python 3.12) with SQLAlchemy ORM, service layer pattern, JWT authentication, request logging, and rate limiting.
- **Database** — PostgreSQL 16 with persistent Docker volume.

### Backend Architecture

The backend follows a layered architecture:

```
Routers (HTTP layer) → Services (Business logic) → Models (Data layer)
```

- **Routers** handle HTTP concerns: request parsing, response formatting, status codes
- **Services** contain all business logic: validation, authorization checks, data operations
- **Models** define the database schema via SQLAlchemy ORM
- **Middleware** provides cross-cutting concerns: request logging with timing, global error handling
- **Rate Limiting** protects auth endpoints from brute-force attacks

## How to Run

### Prerequisites
- Docker and Docker Compose installed

### Steps

```bash
git clone <your-repo-url>
cd hr_portal

# Start all services (builds images on first run)
docker compose up --build
```

The application will be available at:
- **UI:** http://localhost:3000
- **API Docs (Swagger):** http://localhost:3000/docs
- **API Docs (ReDoc):** http://localhost:3000/redoc

No additional setup is required. The database is automatically migrated and seeded with test data on first startup.

## Test Credentials

| Role      | Email            | Password    |
|-----------|------------------|-------------|
| HR        | admin@test.com   | Admin@1234  |
| Candidate | user@test.com    | User@1234   |

## Feature Walkthrough

### HR User (admin@test.com)

1. **Dashboard** — View summary cards (total jobs, open positions, total applications, new applications) and a hiring pipeline breakdown with progress bars.
2. **Manage Jobs** — View all posted jobs in a table with status badges. Filter by status (open/closed/draft). Edit, view applicants, or delete jobs.
3. **Create Job** — Fill out a form with title, description, department, location, employment type, salary range, and status.
4. **Applicants** — View all applicants across jobs or for a specific job. Update application status (applied → reviewing → shortlisted / rejected / hired) via dropdown. Filter by status. View cover letters.
5. **Mass Mail** — Send emails to all candidates, applicants of a specific job, or candidates filtered by application status. View mail history with recipient counts.

### Candidate User (user@test.com)

1. **Dashboard** — View summary cards (total applications, under review, shortlisted, hired) and recent application activity.
2. **Browse Jobs** — View all open positions as cards. Search by title, department, or location with debounced search.
3. **Job Detail** — View full job description, salary range, employment type. Click "Apply Now" to submit an application with an optional cover letter.
4. **My Applications** — Track all submitted applications with current status badges. Filter by status.

## Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Frontend   | React 18, TypeScript, Vite, Tailwind CSS            |
| Backend    | Python 3.12, FastAPI, SQLAlchemy 2.0                |
| Database   | PostgreSQL 16                                       |
| Auth       | JWT (python-jose), bcrypt (passlib)                 |
| HTTP       | Axios (frontend), Uvicorn (backend), Nginx (proxy)  |
| DevOps     | Docker, Docker Compose                              |
| Testing    | Pytest + HTTPX (backend), Vitest (frontend)         |
| UI         | react-router-dom, react-hot-toast                   |

## API Documentation

Interactive Swagger documentation is available at http://localhost:3000/docs when the app is running.

### Key Endpoints

| Method  | Endpoint                          | Description                    | Auth Required |
|---------|-----------------------------------|--------------------------------|---------------|
| POST    | /api/auth/register                | Register new user              | No            |
| POST    | /api/auth/login                   | Login                          | No            |
| GET     | /api/auth/me                      | Get current user               | Yes           |
| GET     | /api/jobs                         | List jobs (paginated)          | Yes           |
| POST    | /api/jobs                         | Create job                     | HR only       |
| PUT     | /api/jobs/{id}                    | Update job                     | HR only       |
| DELETE  | /api/jobs/{id}                    | Delete job                     | HR only       |
| POST    | /api/applications                 | Apply to job                   | Candidate     |
| GET     | /api/applications                 | List applications (paginated)  | Yes           |
| PATCH   | /api/applications/{id}/status     | Update application status      | HR only       |
| POST    | /api/mails                        | Send mass email                | HR only       |
| GET     | /api/mails                        | View mail history              | HR only       |

### Pagination

List endpoints support pagination via query parameters:
- `skip` — Number of records to skip (default: 0)
- `limit` — Maximum records to return (default: 20, max: 100)

## Running Tests

```bash
# Backend tests (28 tests)
docker compose exec backend pytest tests/ -v

# Frontend tests run automatically during Docker build (12 tests)
# To run manually:
docker compose build frontend 2>&1 | grep -A 10 "npm test"
```

### Test Coverage

**Backend (28 tests):**
- Auth: register, login, invalid credentials, duplicate email, token validation
- Jobs: CRUD operations, authorization, search, filtering
- Applications: apply, duplicate prevention, status updates, full hiring flow
- RBAC: candidate cannot access HR endpoints and vice versa

**Frontend (12 tests):**
- Utility functions: salary formatting, employment type labels, status formatting, color classes

## Project Structure

```
hr_portal/
├── docker-compose.yml          # Orchestrates all services
├── .env.example                # Environment variable template
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py             # FastAPI app with middleware
│   │   ├── config.py           # Settings from env vars
│   │   ├── database.py         # SQLAlchemy setup
│   │   ├── dependencies.py     # Auth dependencies (JWT, RBAC)
│   │   ├── middleware.py       # Request logging, error handling
│   │   ├── rate_limit.py       # Auth rate limiting
│   │   ├── seed.py             # Test data seeding
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── routers/            # Thin HTTP route handlers
│   │   ├── services/           # Business logic layer
│   │   └── utils/              # Password hashing, token utils
│   └── tests/                  # Pytest test suite (28 tests)
└── frontend/
    ├── Dockerfile              # Multi-stage build with tests
    ├── .dockerignore
    ├── nginx.conf              # Nginx config with API proxy
    ├── package.json
    └── src/
        ├── api/                # Axios client and API functions
        ├── components/         # Reusable UI components
        ├── context/            # React auth context
        ├── pages/              # Route-level page components
        ├── types/              # TypeScript interfaces
        └── utils/              # Formatters, helpers, tests
```

## Security Measures

- **Password hashing** — bcrypt via passlib
- **JWT authentication** — Access tokens (30 min) + refresh tokens (7 days)
- **Role-based access control** — HR and candidate roles enforced on every endpoint
- **Rate limiting** — Auth endpoints limited to 10 requests/minute per IP
- **Input validation** — Pydantic schemas on backend, HTML5 + TypeScript on frontend
- **CORS** — Configured to allow only the frontend origin
- **SQL injection prevention** — SQLAlchemy ORM, no raw queries
- **Error handling** — Global exception handler prevents stack trace leakage
- **Request logging** — All requests logged with timing and request IDs

## Known Limitations

- **Resume upload** — The schema supports resume URLs, but file upload is not yet implemented. Candidates can apply with a cover letter only.
- **Pagination UI** — Backend supports pagination but the frontend loads all results. For production, add infinite scroll or page controls.
- **Email delivery** — Mass mailing logs to console. For production, integrate with SMTP or a service like SendGrid.
- **Email notifications** — No notifications when application status changes.
- **Password reset** — No forgot-password / reset flow is implemented.
- **Mobile nav** — The navigation is hidden on mobile; a hamburger menu would improve the mobile experience.
- **Rate limiting** — In-memory rate limiter; for multi-instance deployments, use Redis.
