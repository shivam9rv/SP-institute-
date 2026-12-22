# SP Institute of Technology — implementation roadmap

Build order matches the brief: analysis, setup, public site, auth, student portal, admin portal, backend completion, testing, final delivery.

This analysis phase is complete when the four design documents exist. **Do not implement the application until a code repository is available to workers.**

Institution rules for every phase:

- Unique identity for SP Institute of Technology. Warwick is information-architecture inspiration only.
- Do not invent history, leadership, accreditation, rankings, official courses, or fees.
- Sample records are labelled **DEMO**. Contact and leadership fields are editable placeholders.
- Public, student, and admin UIs read the API. No static dummy catalogues.
- Update `DEVELOPMENT_PROGRESS.md` and `IMPLEMENTATION_STATUS.md` at the end of each phase.

## First implementation slice

**Name: Slice 1 — Foundation**

This is the first coding slice after analysis. It is brief phase **setup**, plus a thin vertical proof that the public home can read PostgreSQL through FastAPI.

Slice 1 is done when all of the following are true:

1. Monorepo exists with `frontend/` (React, TypeScript, Vite, Tailwind) and `backend/` (FastAPI, SQLAlchemy, Alembic).
2. Docker Compose runs `web`, `api`, `postgres`, `redis`, and Mailpit.
3. `.env.example` lists every secret name and no real values.
4. Alembic creates identity, site settings, website pages/sections, announcements, and navigation tables (full schema may land in the same initial revision if cheaper).
5. Seed writes Super Admin from env, public settings placeholders (`[Address placeholder]`, and similar), hero headline, and one DEMO announcement.
6. `GET /api/health` and `GET /api/health/ready` work.
7. `GET /api/v1/public/home` returns CMS-backed hero and announcement data.
8. React shell renders public, `/student`, and `/admin` layouts with the design tokens (navy, white, muted gold, light grey, subtle blue) and a logo wordmark placeholder.
9. Public home shows the hero headline **Building Knowledge. Inspiring Innovation. Shaping Tomorrow.** and the three hero buttons, with announcement text loaded from the API.
10. README explains Compose, migrations, and DEMO seed.

Slice 1 does **not** include the full public IA, admissions wizard, student records, or admin CMS screens. Those start in later phases.

Out of scope until a repository exists: git commits, PRs, and deploys.

---

## Phase 1 — Analysis

**Status: complete when these documents are published.**

Deliverables:

- `docs/architecture.md`
- `docs/database.md`
- `docs/api-contracts.md`
- `docs/implementation-roadmap.md`

Exit: a later worker can implement without inventing stack, schema, routes, or placeholder policy.

## Phase 2 — Setup (Slice 1 — Foundation)

Depends on: repository access.

Work:

- Scaffold frontend and backend as in `architecture.md` §5.
- Docker Compose, logging, health checks.
- Alembic baseline and DEMO seed command.
- Design tokens, public/student/admin layouts, React Router skeleton.
- Public home wired to `/api/v1/public/home`.
- CI placeholder: lint + unit test jobs if the forge is available.

Exit: Slice 1 checklist above.

## Phase 3 — Public site

Depends on: Slice 1.

Work:

- All public routes in `architecture.md` §6.1.
- Home sections from the brief, each CMS-backed.
- About, academics, admissions info, research, campus, news, events, contact.
- Course discovery filters: level, department, duration, study mode, eligibility, category. Course detail pages from PostgreSQL.
- Placeholder pages for history, leadership, accreditation, fees, contact details.
- Search, sitemap, robots.txt, SEO tags, Open Graph, JSON-LD.
- Contact form, newsletter, event registration stored in the database.
- Admissions wizard steps 1–10 against admission APIs (applicant auth can be minimal until Phase 4, but submit must persist).
- Responsive public layout. Every nav item, filter, and form works.

Exit: a visitor can browse DEMO catalogue, read placeholder About pages, search, submit contact, and complete a DEMO application through to an application number and acknowledgement PDF.

## Phase 4 — Auth

Depends on: Phase 2; can overlap late Phase 3.

Work:

- Student login (student ID or email), staff login, applicant login.
- JWT access + refresh rotation, password hashing, email verification, password reset, lockout, session list/revoke.
- RBAC tables seeded with the eight staff/student roles plus applicant.
- Backend permission dependencies.
- Separate `/student/login` and `/admin/login`.
- Rate limits on auth routes.
- Audit login success/failure.

Exit: students cannot open `/admin`; staff cannot use the student login endpoint; locked accounts receive 423; refresh works; DEMO credentials documented.

## Phase 5 — Student portal

Depends on: Phase 4 and student-related tables.

Work:

- Dashboard, profile, attendance (view only), academics, assignments and submit, examinations, published results, fees and receipts, library loans, notifications, support tickets, document requests.
- Own-record isolation tests.
- No hardcoded student information in the frontend.

Exit: a DEMO student can log in and complete each student workflow against seeded rows.

## Phase 6 — Admin portal

Depends on: Phase 4.

Work:

- Dashboard metrics and charts.
- CRUD for students, faculty, departments, programmes, courses.
- Admission review, approve, reject, request documents.
- Attendance marking, assignment grading, exam marks, result publication.
- Finance: DEMO fee structures, invoices, manual payments, receipts. Gateway button disabled without keys.
- CMS: pages, media, navigation, settings placeholders, news and events publish/schedule/delete.
- Targeted notifications.
- Reports with filters and CSV/PDF export.
- Audit log viewer.
- Faculty scoped to assigned courses.

Exit: an admin can publish a CMS page and see it on the public site; an admission officer can approve a DEMO application into a student enrolment.

## Phase 7 — Backend completion

Depends on: Phases 3–6.

Work:

- Remaining REST resources in `api-contracts.md`.
- Redis jobs: scheduled publish, email, overdue invoices/library.
- Storage adapter (Cloudinary or MinIO/S3).
- PDF for acknowledgement, receipt, reports.
- Payment gateway interface; Razorpay adapter behind env keys.
- Secure private file downloads.
- Full-text search.
- Consistent envelopes, pagination, validation, Swagger.

Exit: the seven brief workflows run on real database records:

1. Admission through enrolment  
2. Attendance  
3. Assignment  
4. Examination and results  
5. Fees and receipt  
6. CMS publish to public site  
7. Targeted notifications  

## Phase 8 — Testing

Depends on: Phase 7.

Work:

- Unit, API, component, auth, permission, DB integration, workflow, and e2e tests.
- Permission tests: student isolation, faculty scope, role denials.
- Public placeholder tests: accreditation and fees pages do not contain invented official claims.
- Fix defects. Re-run the seven workflows.

Exit: documented test commands pass in Compose.

## Phase 9 — Final delivery

Depends on: Phase 8.

Work:

- README, backup/restore notes, env examples, Docker.
- `DEVELOPMENT_PROGRESS.md` and `IMPLEMENTATION_STATUS.md` current.
- Deploy or local URLs for public site, `/student`, `/admin`.
- DEMO credentials for student and each staff role.
- Confirm production-facing copy still uses placeholders where facts are missing.

Exit: delivery note with URLs, DEMO credentials, and known placeholder list.

---

## Suggested worker split after the repository exists

| Order | Slice | Phases |
| --- | --- | --- |
| 1 | Slice 1 — Foundation | 2 |
| 2 | Public site and admissions wizard | 3 |
| 3 | Auth and RBAC | 4 |
| 4 | Student portal | 5 |
| 5 | Admin portal and CMS | 6 |
| 6 | Integrations and remaining APIs | 7 |
| 7 | Tests and delivery | 8–9 |

Do not start Slice 1 until workers can clone the repository. Do not skip Slice 1 and build UI against mock JSON.

## Definition of done for any implementation phase

- Features in the phase use the API and database.
- DEMO labels visible on sample records.
- Placeholders used for missing institutional facts.
- Important controls work.
- Progress files updated.
- No secrets committed.
