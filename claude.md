# HR Job Portal — Project Instructions

This file is the single source of truth for building and maintaining this repository. Any AI assistant or developer working on this project must read and follow these instructions before writing code.

---

## 1. Assignment Objective

Build a **production-ready, full-stack HR Job Portal** with two distinct user roles:

| Role | Purpose |
|------|---------|
| **HR** | Create and manage job postings, review applications, update application status |
| **Candidate** | Browse open jobs, apply with a profile/resume, track application status |

The solution will be evaluated on code quality, security, Docker setup, documentation, and tests — not just whether it runs.

**Non-negotiable deliverables:**

- Frontend UI
- Backend API / service layer
- Database with persistent storage
- Authentication with role-based access control (HR vs Candidate)
- Docker Compose — entire stack starts with one command
- README.md meeting all sections listed in Section 8
- At least basic unit or integration tests
- Clean git history (logical commits, no single dump commit)

**Submission deadline:** 24 May, 8:30 PM — share GitHub repo URL with assessors.

---

## 2. Recommended Tech Stack

Choose pragmatic, well-documented tools. The stack below is the default unless the repo already commits to something else — stay consistent once chosen.

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Frontend** | React + Vite + TypeScript | Fast dev experience, component-based UI |
| **Backend** | FastAPI (Python 3.11+) | Typed APIs, automatic OpenAPI docs, easy testing |
| **Database** | PostgreSQL 16 | Relational data, Docker-friendly, production-standard |
| **ORM / Migrations** | SQLAlchemy 2 + Alembic | Schema versioning, testable data layer |
| **Auth** | JWT (access token) + bcrypt password hashing | Stateless, role claims in token payload |
| **Validation** | Pydantic (backend), Zod or native validation (frontend) | Input validation on both layers |
| **Testing** | pytest (backend), Vitest or React Testing Library (frontend) | Meets assessment test requirement |
| **Containerisation** | Docker + Docker Compose | Mandatory per assignment |

Do not introduce additional major dependencies without a clear reason.

---

## 3. Architecture

```
┌─────────────────┐     HTTP/REST      ┌─────────────────┐
│   Frontend UI   │ ◄──────────────► │   Backend API   │
│  (React + Vite) │   localhost:3000  │    (FastAPI)    │
│                 │                   │  localhost:8000 │
└─────────────────┘                   └────────┬────────┘
                                               │ SQL
                                      ┌────────▼────────┐
                                      │   PostgreSQL    │
                                      │  (Docker vol.)  │
                                      └─────────────────┘
```

**Service communication rules:**

- Frontend talks to backend via REST over the Docker network (use service names internally, expose ports to host for browser access).
- Backend is the only service that connects to the database.
- Secrets and config come from environment variables — never hardcoded.
- Database data persists via a named Docker volume.

---

## 4. Docker Requirements (Mandatory)

The assessor must be able to run the entire application with **no manual setup** beyond cloning:

```bash
git clone <repo-url>
cd <project-folder>
docker compose up --build
```

**Docker Compose must include:**

| Service | Responsibilities |
|---------|------------------|
| `db` | PostgreSQL with healthcheck, persistent volume |
| `backend` | API server; waits for DB healthy; runs migrations + seed on startup |
| `frontend` | Serves built UI or dev server proxied to backend |

**Rules:**

- Single command startup: `docker compose up --build`
- Provide a `.env.example` with all required variables documented; copy to `.env` automatically in README or use sane defaults in `docker-compose.yml` for assessment
- Seed test users and sample jobs on first startup so assessors can log in immediately
- Do **not** require the assessor to run migrations, pip install, or npm install manually
- Handle `depends_on` with healthchecks so backend does not start before DB is ready
- `.gitignore` must exclude build artefacts, `node_modules`, `__pycache__`, `.env`, IDE files

---

## 5. Domain Model & Features

### 5.1 Core Entities

- **User** — email, hashed password, role (`hr` | `candidate`), name, created_at
- **Job** — title, description, location, employment_type, salary_range (optional), status (`open` | `closed`), posted_by (HR user), created_at, updated_at
- **Application** — job_id, candidate_id, cover_letter (optional), resume_url or resume_text, status (`submitted` | `under_review` | `accepted` | `rejected`), applied_at, updated_at

Extend only if needed; keep the model focused.

### 5.2 HR Features

| Feature | Description |
|---------|-------------|
| Login / Logout | HR-only routes after auth |
| Dashboard | Summary: open jobs count, total applications, recent applications |
| Create Job | Form with validation; job appears in open listings |
| Manage Jobs | List own/all jobs; edit details; close/reopen jobs |
| View Applications | See all applications per job |
| Update Application Status | Move applications through workflow (under_review → accepted/rejected) |

### 5.3 Candidate Features

| Feature | Description |
|---------|-------------|
| Register / Login | Candidate self-registration + login |
| Browse Jobs | Paginated/filtered list of open jobs only |
| Job Detail | Full job description + Apply button |
| Apply to Job | Submit application (prevent duplicate apply to same job) |
| My Applications | List applications with current status |

### 5.4 Out of Scope (document in README)

- Email notifications
- File upload to cloud storage (resume as text field or simple local upload is acceptable)
- OAuth / SSO
- Admin panel beyond HR role
- Real-time chat

---

## 6. Security & Code Quality

### Authentication & Authorisation

- Hash passwords with bcrypt (or argon2); never store plain text
- JWT includes `sub` (user id) and `role`; validate on every protected endpoint
- HR endpoints reject candidate tokens; candidate endpoints reject HR-only actions
- Return 401 for unauthenticated, 403 for wrong role — not 500

### Input Validation

- Validate all request bodies and query params on the backend (Pydantic)
- Validate forms on the frontend before submit
- Sanitise and length-limit text fields (job description, cover letter)

### Error Handling

- Use consistent API error shape: `{ "detail": "message" }` or structured field errors
- Do not leak stack traces or internal paths to the client in production mode
- Do not log passwords, tokens, or full resume content

### Configuration

- All secrets via env vars: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRY`, etc.
- Provide `.env.example`; never commit `.env`

### Code Organisation

```
hr_portal/
├── docker-compose.yml
├── .env.example
├── README.md
├── claude.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   ├── services/
│   │   └── auth/
│   ├── alembic/
│   └── tests/
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── pages/
        ├── components/
        ├── api/
        ├── hooks/
        └── types/
```

- Separation of concerns: routers → services → models
- Meaningful names; no magic strings for roles/statuses (use enums)
- Self-documenting code; comments only for non-obvious business rules

---

## 7. Testing Requirements

Write tests that prove real behaviour, not trivial assertions.

**Backend (minimum):**

- Auth: login success/failure, token required on protected routes
- Authorisation: candidate cannot access HR-only endpoints
- Jobs: HR can create; candidate sees only open jobs
- Applications: candidate can apply once; duplicate rejected

**Frontend (minimum):**

- One component test (e.g. login form validation) OR one integration test against mocked API

**Run tests:**

```bash
# Backend (inside container or locally)
docker compose exec backend pytest

# Frontend
docker compose exec frontend npm test
```

Document test commands in README.

---

## 8. README.md Requirements

The README is part of the submission. It must include all sections below.

### a) Project Overview

Brief description: HR Job Portal for posting jobs (HR) and applying to jobs (Candidates).

### b) Architecture

Include the diagram from Section 3 or an equivalent description of UI ↔ API ↔ DB flow.

### c) How to Run

```bash
git clone <your-repo-url>
cd <project-folder>
docker compose up --build
```

- State UI URL: **http://localhost:3000** (adjust if different)
- State API URL: **http://localhost:8000** (and `/docs` for Swagger if FastAPI)
- No extra setup steps beyond what is documented

### d) Test Credentials

Seed these users on startup:

| Role | Email | Password |
|------|-------|----------|
| HR | admin@test.com | Admin@1234 |
| Candidate | user@test.com | User@1234 |

### e) Feature Walkthrough

Step-by-step for assessors:

1. **HR flow:** Log in as admin → create a job → view applications → update status
2. **Candidate flow:** Register or log in as user → browse jobs → apply → check My Applications

### f) Tech Stack

List frameworks, libraries, and tools used.

### g) Known Limitations

Be transparent about anything incomplete or intentionally scoped out (see Section 5.4).

---

## 9. Git & Submission

- Push to a public GitHub repo (or share with assessors)
- Clean repo: proper `.gitignore`, no build artefacts committed
- Logical commit history — e.g. scaffold → auth → jobs → applications → docker → tests → readme
- Do not commit secrets, `.env`, or credentials

---

## 10. Evaluation Criteria (Build With These in Mind)

| Dimension | Expectation |
|-----------|-------------|
| Code Quality & Organisation | Modular, readable, consistent naming |
| Best Practices | Env vars, separation of config, version control |
| Security | Auth, authorisation, validation, safe data handling |
| Docker & DevOps | Single-command startup, volumes, networking |
| Documentation | README lets assessor run without help |
| Testing | Meaningful tests, edge cases |
| AI Tool Usage | Efficient, judicious use of Claude Code |

---

## 11. Commands Reference

Update this section as tooling is added.

```bash
# Start entire stack (primary command for assessors)
docker compose up --build

# Stop stack
docker compose down

# Stop and remove volumes (fresh DB)
docker compose down -v

# Backend tests
docker compose exec backend pytest

# Backend lint (if configured)
docker compose exec backend ruff check .

# Frontend tests
docker compose exec frontend npm test

# View logs
docker compose logs -f backend
```

---

## 12. Coding Conventions

- Keep changes focused and minimal; avoid unrelated refactors
- Match existing naming, patterns, and file organisation
- Prefer clear, self-documenting code over excessive comments
- Handle errors explicitly; do not swallow exceptions silently
- Add tests for meaningful behaviour, not trivial assertions
- Read surrounding code before making changes

---

## 13. HR Domain Guidelines

- Treat candidate data (email, resume, applications) as **PII** — validate access, avoid logging PII
- Use consistent terminology: **HR**, **candidate**, **job posting**, **application**, **application status**
- HR actions on applications should be auditable (who changed status, when — via `updated_at` at minimum)
- Candidates see only their own applications; HR sees applications for their jobs

---

## 14. Do Not

- Do not commit secrets, `.env` files, or credentials
- Do not expose PII in logs, error messages, or unauthorised API responses
- Do not bypass authorisation checks for convenience
- Do not require manual DB setup, migration runs, or dependency installs outside Docker
- Do not ship a UI-only or API-only solution — all three layers are required
- Do not use real or sensitive data for test credentials

---

## 15. Notes for AI Assistants

1. **Read this file first** before making any changes
2. **Shippable over perfect** — a working, clean, dockerised app beats an over-engineered partial one
3. **Verify end-to-end** — after changes, ensure `docker compose up --build` still works
4. **Seed data** — test users and at least 2–3 sample jobs must exist after startup
5. **Role separation** — every protected route must enforce role checks on the backend (frontend guards are not enough)
6. **Update this file** when stack, structure, or commands change
7. **Update README** in the same PR/commit series as feature work — do not leave README stale
8. Run relevant tests after substantive changes
9. Prefer completing one vertical slice (e.g. auth end-to-end) before scattering partial work across layers

---

## 16. Definition of Done

The project is complete when an assessor on a fresh machine can:

1. Clone the repository
2. Run `docker compose up --build`
3. Open http://localhost:3000
4. Log in as HR and candidate using README credentials
5. Complete the full feature walkthrough in Section 8e
6. Run documented test commands successfully

If any step fails without documented extra setup, the submission is not ready.
