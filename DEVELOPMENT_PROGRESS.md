# Development progress

## Phase 1 — Analysis

Complete. Architecture, database, API contracts, and roadmap are in `docs/`.

## Phase 2 — Setup (Slice 1 — Foundation)

In progress / delivered in this change:

- Monorepo with `frontend/` and `backend/`
- Docker Compose for web, api, postgres, redis, Mailpit
- Alembic baseline for identity and CMS foundation tables
- DEMO seed for Super Admin, placeholder settings, hero, announcement, navigation
- Health and public home APIs
- React shell for public, student, and admin layouts
- Public home reads hero and announcements from the API

## Follow-up after Slice 1

- Public pages now load CMS and DEMO catalogue, news, events, contact, and search data.
- Student and staff DEMO login works.
- Student portal pages load and update the signed-in student's own records.
- Public site uses a crest logo and a more complete visual layout.

## Later phases

Admin management screens, full admissions workflow, payments, and final delivery remain.
