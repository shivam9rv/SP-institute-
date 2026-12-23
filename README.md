# SP Institute of Technology

Public website, student portal (`/student`), and admin portal (`/admin`) on one FastAPI + PostgreSQL backend.

This repository currently contains **Slice 1 — Foundation**: project setup, health checks, CMS-backed public home, and portal shells. Later phases add the full public site, authentication, student records, and admin CMS.

Warwick is information-architecture inspiration only. Do not copy Warwick branding or content. Do not invent history, leadership, accreditation, rankings, official courses, or fees. Sample records are labelled **DEMO**. Contact and leadership fields are editable placeholders.

## Run with Docker Compose

```bash
cp .env.example .env
# Edit .env and replace every change-me value.
docker compose up --build
```

- Public site: http://localhost:5173
- Student portal: http://localhost:5173/student
- Admin portal: http://localhost:5173/admin
- API docs: http://localhost:8000/api/docs
- Mailpit: http://localhost:8025

## Phone app

The React Native app lives in `mobile/`. It reuses the existing API and does not replace the website.

```bash
cd mobile
npm install
npx expo start
```

Install Expo Go on a phone and scan the QR code. For a computer browser preview, run `npm run web` in `mobile/`. Details are in `mobile/README.md`.

Compose runs migrations and the DEMO seed on API start.

## Run locally without Compose

Requirements: Python 3.12, Node 22, PostgreSQL 16, Redis.

```bash
cp .env.example .env
# Point DATABASE_URL and REDIS_URL at local services.

# API
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
alembic upgrade head
python -m app.seed.run
uvicorn app.main:app --reload --port 8000

# Web (another terminal)
cd frontend
npm install
npm run dev
```

Health:

- `GET /api/health`
- `GET /api/health/ready`
- `GET /api/v1/public/home`

## DEMO seed

Development seed writes:

- Roles and permissions
- A Super Admin from `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD`
- Placeholder contact settings (`[Address placeholder]`, and similar)
- Hero headline: Building Knowledge. Inspiring Innovation. Shaping Tomorrow.
- One DEMO announcement

Default local DEMO accounts (development only):

- Super Admin: `xena.w@example.org` / `ChangeMeDemo!23`
- Student: `SPIT2026DEMO001` or `zara.p@example.net` / `ChangeMeDemo!23`

Change these in `.env` before any shared deployment.

## Tests

```bash
cd backend
source .venv/bin/activate
pytest
```

## Backup notes

```bash
pg_dump "$DATABASE_URL" > spit-backup.sql
psql "$DATABASE_URL" < spit-backup.sql
```

Use a libpq URL for `pg_dump` (`postgresql://...`), not the SQLAlchemy `postgresql+psycopg://` form.

## Design documents

- `docs/architecture.md`
- `docs/database.md`
- `docs/api-contracts.md`
- `docs/implementation-roadmap.md`
