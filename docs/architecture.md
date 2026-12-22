# SP Institute of Technology — system architecture

Status: design only. The code repository is not available to workers yet. Implement from this document, `database.md`, `api-contracts.md`, and `implementation-roadmap.md`.

Institution name: **SP Institute of Technology**.  
Information-architecture inspiration only: [University of Warwick](https://warwick.ac.uk/) (clear public destinations, course discovery with filters, separate news and events, research as its own destination, campus life, contact in the footer). Do not copy Warwick branding, logo, copy, rankings, course catalogue, or proprietary design.

## 1. Current situation

| Item | State |
| --- | --- |
| Project brief | Present at `internal/project-brief.md` |
| Architecture documents | This set (written in the analysis phase) |
| Application code | None |
| Git repository | Not linked to this environment; workers cannot clone or commit yet |
| Workspace | Empty |
| Institutional facts | Not supplied: history, leadership names, accreditation, rankings, official courses, and fees must stay placeholders or labelled DEMO |

Until real information is provided:

- Sample operational records use `is_demo = true` and a visible **DEMO** label in UI and exports.
- Contact, leadership, history, accreditation, rankings, official programme lists, and fees are **editable placeholders**, not invented facts.
- Public copy must not claim approvals, rankings, or a founding story.

## 2. Product shape

Three connected surfaces, one FastAPI backend, one PostgreSQL database.

| Surface | Audience | Base path | Auth |
| --- | --- | --- | --- |
| Public institutional website | Visitors, applicants | `/` | Public; optional applicant session for admissions |
| Student portal | Enrolled students | `/student` | Student ID or email + password |
| Admin portal | Staff | `/admin` | Separate staff login |

Later roles (already in RBAC, not separate apps): Faculty, Admission Officer, Academic Administrator, Examination Officer, Accounts Officer, Admin, Super Admin.

```mermaid
flowchart LR
  subgraph clients [Browsers]
    Public["Public site /"]
    Student["Student portal /student"]
    Admin["Admin portal /admin"]
  end

  subgraph edge [Edge]
    Nginx["Nginx reverse proxy"]
  end

  subgraph app [Application]
    Web["React SPA Vite"]
    API["FastAPI /api/v1"]
    Worker["Background jobs"]
  end

  subgraph data [Data and services]
    PG[(PostgreSQL)]
    Redis[(Redis)]
    Store["Object storage Cloudinary or S3-compatible"]
    Mail["Email SMTP"]
    PDF["PDF renderer"]
    Pay["Payment gateway interface"]
  end

  Public --> Nginx
  Student --> Nginx
  Admin --> Nginx
  Nginx --> Web
  Nginx --> API
  Web --> API
  API --> PG
  API --> Redis
  API --> Store
  API --> Mail
  API --> PDF
  API --> Pay
  Worker --> PG
  Worker --> Redis
  Worker --> Mail
```

## 3. Design principles

1. **One source of truth.** Public pages, student records, and admin CMS all read PostgreSQL through the API. Do not ship static dummy catalogues in the frontend.
2. **Backend authorization.** Every mutating and private read is authorized on the server. Hiding a button is not access control.
3. **Own-record isolation.** A student token can only read or write that student’s rows.
4. **Placeholders over invention.** Missing institutional facts render as CMS-editable placeholder text.
5. **DEMO is visible.** Seed data is labelled DEMO in the database, API, and UI.
6. **Integrations behind interfaces.** Storage, email, PDF, and payments can run with local or stub adapters when credentials are missing.
7. **Premium university aesthetic.** Navy, white, muted gold, light grey, subtle blue. Unique logo placeholder. No generic dashboard chrome on the public site.
8. **Working controls.** Every important button, form, link, filter, and nav item must perform a real action.

## 4. Runtime and stack

Use current stable, mutually compatible versions at implementation time. Pin them in lockfiles.

| Layer | Choice |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod |
| Backend | Python, FastAPI, REST, Pydantic, SQLAlchemy 2, Alembic, JWT |
| Database | PostgreSQL |
| Cache, rate limit, lockout, job broker | Redis |
| Files | Cloudinary, or S3-compatible storage (MinIO in Docker for local) |
| Email | SMTP; console or Mailpit adapter in development |
| PDF | Server-side renderer (WeasyPrint or equivalent) for acknowledgements, receipts, reports |
| Payments | Gateway interface; Razorpay adapter later. Never store card numbers, CVV, or full PAN |
| Packaging | Docker Compose: `web`, `api`, `worker`, `postgres`, `redis`, `mailpit`, optional `minio` |
| API docs | OpenAPI / Swagger at `/api/docs` in non-production |

Suggested local ports: web `5173`, api `8000`, postgres `5432`, redis `6379`, mailpit `8025`.

## 5. Repository layout

The brief asks to follow suggested FastAPI and React folder structures. The brief file does not include those trees, so the layout below is the implementation contract.

```
/
  README.md
  DEVELOPMENT_PROGRESS.md
  IMPLEMENTATION_STATUS.md
  docker-compose.yml
  .env.example
  frontend/
    index.html
    package.json
    vite.config.ts
    tailwind.config.ts
    src/
      main.tsx
      app/                 # router, providers, query client
      layouts/             # PublicLayout, StudentLayout, AdminLayout, AuthLayout
      pages/
        public/
        student/
        admin/
        auth/
      features/            # domain UI: admissions, cms, attendance, ...
      components/          # design-system primitives
      api/                 # typed clients per resource
      hooks/
      lib/                 # auth storage, seo, formatters
      styles/              # tokens, global CSS
      types/
    public/                # favicon, robots handled by API in prod
  backend/
    pyproject.toml
    alembic.ini
    alembic/
    app/
      main.py
      core/                # config, security, deps, logging, rate limit, errors
      db/                  # session, base
      models/
      schemas/
      api/v1/              # routers grouped by surface and resource
      services/
      repositories/
      integrations/        # storage, email, pdf, payments
      workers/
      seed/                # DEMO seed only
    tests/
  docs/                    # optional copy of these design docs
```

One Vite app serves all three surfaces with route-level code splitting. Public, student, and admin use separate layouts and separate auth stores.

## 6. Frontend architecture

### 6.1 Routing

Public (SEO URLs):

- `/` home
- `/about`, `/about/overview`, `/about/vision`, `/about/mission`, `/about/history`, `/about/leadership`, `/about/director-message`, `/about/chairman-message`, `/about/governing-body`, `/about/governance`, `/about/accreditation`, `/about/policies`, `/about/infrastructure`
- `/academics`, `/academics/faculties`, `/academics/departments`, `/academics/departments/:slug`, `/academics/programmes`, `/academics/programmes/:slug`, `/academics/undergraduate`, `/academics/postgraduate`, `/academics/diploma`, `/academics/doctoral`, `/academics/calendar`, `/academics/regulations`, `/academics/curriculum`, `/academics/learning-resources`
- `/academics/courses` discovery with filters; `/academics/courses/:slug` detail
- `/admissions`, `/admissions/how-to-apply`, `/admissions/eligibility`, `/admissions/process`, `/admissions/dates`, `/admissions/fees`, `/admissions/scholarships`, `/admissions/international`, `/admissions/faqs`, `/admissions/contact`
- `/admissions/apply` steps 1–10; `/admissions/apply/:applicationNumber` status
- `/research`, `/research/centres`, `/research/centres/:slug`, `/research/projects`, `/research/projects/:slug`, `/research/publications`, `/research/innovation`, `/research/industry`, `/research/facilities`, `/research/faculty/:slug`
- `/campus`, `/campus/infrastructure`, `/campus/laboratories`, `/campus/library`, `/campus/computer-facilities`, `/campus/sports`, `/campus/clubs`, `/campus/activities`, `/campus/accommodation`, `/campus/transportation`, `/campus/gallery`
- `/news`, `/news/:slug`, `/events`, `/events/:slug`, `/events/calendar`
- `/contact`, `/search`
- `/login` redirects by role after auth; `/student/login`; `/admin/login`

Student (`/student`, authenticated):

- `/student` dashboard
- `/student/profile`, `/student/attendance`, `/student/academics`, `/student/assignments`, `/student/assignments/:id`
- `/student/examinations`, `/student/results`, `/student/fees`, `/student/library`
- `/student/notifications`, `/student/support`, `/student/documents`

Admin (`/admin`, authenticated staff):

- `/admin` dashboard
- `/admin/students`, `/admin/faculty`, `/admin/departments`, `/admin/programmes`, `/admin/courses`
- `/admin/admissions`, `/admin/admissions/:id`
- `/admin/attendance`, `/admin/examinations`, `/admin/results`, `/admin/finance`
- `/admin/library`, `/admin/cms`, `/admin/cms/pages/:id`, `/admin/news`, `/admin/events`, `/admin/media`
- `/admin/notifications`, `/admin/reports`, `/admin/audit-logs`, `/admin/users`, `/admin/roles`
- `/admin/settings` for contact and institute placeholders

Unknown routes render a branded 404 with search and primary nav.

### 6.2 Public information architecture

Top navigation (unique to SP Institute of Technology):

1. About
2. Academics
3. Admissions
4. Research
5. Campus
6. News
7. Events
8. Contact

Utility: search, Student portal, Apply Now.

Home sections, in order: announcement bar, logo and header, navigation, cinematic hero, introduction, programmes, departments, why choose, research, campus life, news, events, admission announcement, testimonials, industry partnerships, gallery, important links, newsletter, footer.

Hero headline (fixed by brief): **Building Knowledge. Inspiring Innovation. Shaping Tomorrow.**  
Hero buttons: Explore Programmes, Apply Now, Discover Our Institute.

Each home section is CMS-backed (`website_pages` + related published records). Empty sections show a labelled placeholder, not invented achievements.

### 6.3 Design system

Tokens in `frontend/src/styles`:

| Token | Role |
| --- | --- |
| `--color-navy` | Primary text, header, footer |
| `--color-white` | Page background |
| `--color-gold` | Muted accent, rules, focus |
| `--color-grey` | Light grey surfaces |
| `--color-blue` | Subtle interactive blue |
| `--font-display` | Headlines |
| `--font-body` | Body |

Logo: SVG wordmark placeholder “SP Institute of Technology” until a real mark is supplied. Do not use Warwick’s logo or lockup.

Public site: editorial layout, large type, photography slots with placeholder media.  
Student and admin: denser, still using the same tokens; admin is a working console, not a marketing page.

Responsive breakpoints: 640 / 768 / 1024 / 1280. Keyboard access, visible focus, skip link, labelled forms, alt text from media records.

### 6.4 Client data and forms

- TanStack Query for all server state. Query keys include surface and filters.
- React Hook Form + Zod for every form. Mirror server validation messages.
- Access token in memory; refresh token in `httpOnly` `Secure` `SameSite=Lax` cookie issued by the API. Do not put refresh tokens in `localStorage`.
- Public pages set `document.title`, meta description, Open Graph tags, and JSON-LD from API SEO fields.
- DEMO badge component reads `is_demo` from API payloads.

## 7. Backend architecture

### 7.1 Layers

1. **Routers** — HTTP, auth dependency, pagination params, response envelope.
2. **Schemas** — Pydantic request/response models.
3. **Services** — workflows (submit application, publish page, issue receipt).
4. **Repositories** — SQLAlchemy queries, soft-delete filters.
5. **Integrations** — storage, email, PDF, payments.

Consistent JSON envelope:

```json
{
  "data": {},
  "meta": { "page": 1, "page_size": 20, "total": 0 },
  "error": null
}
```

Error envelope:

```json
{
  "data": null,
  "meta": null,
  "error": {
    "code": "validation_error",
    "message": "Human readable summary",
    "details": [{ "field": "email", "message": "Invalid email" }]
  }
}
```

HTTP mapping: 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 423 locked, 429 rate limited, 500 unexpected.

List endpoints: `page`, `page_size` (default 20, max 100), `q`, `sort`, resource filters. Default sort documented per resource.

### 7.2 API surfaces

| Prefix | Purpose |
| --- | --- |
| `/api/v1/public` | Unauthenticated published content, search, contact, newsletter, public admission start |
| `/api/v1/auth` | Login, refresh, logout, password reset, email verification |
| `/api/v1/student` | Student portal; own records only |
| `/api/v1/admin` | Staff operations, CMS, reports, audit |
| `/api/v1/files` | Authorized download of private documents |
| `/api/health` | Liveness and readiness |

Full contracts: `api-contracts.md`.

### 7.3 Modules

| Module | Responsibilities |
| --- | --- |
| Identity | Users, roles, permissions, sessions, lockout, verification |
| Organisation | Faculties, departments, academic years, semesters |
| Catalogue | Programmes, courses, modules, public discovery |
| Admissions | 10-step application, documents, review, enrolment handoff |
| Student records | Profiles, enrolments, academics view |
| Attendance | Sessions and records; students view only |
| Learning | Assignments and submissions |
| Examinations | Exams, subjects, marks, results publication |
| Finance | Fee structures, invoices, payments, receipts, scholarships |
| Library | Catalogue, issues, student loans |
| CMS | Pages, sections, media, menus, settings, announcements |
| News and events | Articles, events, registrations, calendar |
| Research | Centres, projects, publications, faculty research profiles |
| Communications | Notifications, newsletter, contact, support, document requests |
| Reporting | Filtered CSV/PDF exports |
| Audit | Append-only audit log |

### 7.4 Background jobs

Redis-backed worker:

- Send email (verification, reset, application acknowledgement, notification fan-out)
- Publish scheduled news, events, and pages when `publish_at <= now()`
- Mark overdue invoices and library issues
- Generate PDF artefacts asynchronously when large
- Expire refresh sessions

## 8. Authentication and RBAC

### 8.1 Login

| Portal | Identifier | Endpoint |
| --- | --- | --- |
| Student | Student ID **or** email + password | `POST /api/v1/auth/student/login` |
| Admin / staff | Staff email + password | `POST /api/v1/auth/staff/login` |
| Applicant | Email + password created at admission step 1 | `POST /api/v1/auth/applicant/login` |

Successful login returns a short-lived JWT access token (15 minutes) and sets a refresh cookie (7 days, rotated on use). Access token claims: `sub` (user id), `roles`, `portal` (`student` \| `staff` \| `applicant`), `sid` (session id).

Password hashing: Argon2id (or bcrypt if Argon2 is unavailable).  
Email verification required before student or staff portal use.  
Password reset: single-use token, 1 hour TTL, email link.  
Lockout: 5 failed attempts in 15 minutes → 15 minute lock; stored in Redis and `users.locked_until`.  
Logout revokes the refresh session. Staff can revoke all sessions for a user.

CSRF: refresh and cookie-authenticated posts require a CSRF token header. Bearer access tokens on `/api/v1` are not cookie-authenticated.

### 8.2 Roles

| Role | Portal | Intent |
| --- | --- | --- |
| Super Admin | Admin | All permissions, role assignment, settings |
| Admin | Admin | Broad operations except Super Admin role grants |
| Admission Officer | Admin | Applications, documents, admission decisions |
| Academic Administrator | Admin | Departments, programmes, courses, enrolments, academic CMS |
| Examination Officer | Admin | Exams, marks, results publication |
| Accounts Officer | Admin | Fees, invoices, payments, receipts, scholarships |
| Faculty | Admin (limited) | Assigned courses: attendance, assignments, marks entry |
| Student | Student | Own records |
| Applicant | Public apply flow | Own application until enrolment |

A user may hold more than one staff role. Effective permissions are the union of role permissions.

### 8.3 Permission catalogue

Permissions are `resource.action` strings. Seed at least:

- `users.read`, `users.write`, `roles.assign`
- `students.read`, `students.write`
- `faculty.read`, `faculty.write`
- `departments.write`, `programmes.write`, `courses.write`
- `admissions.read`, `admissions.review`, `admissions.decide`
- `attendance.read`, `attendance.write`
- `assignments.write`, `assignments.grade`
- `exams.write`, `marks.write`, `results.publish`
- `finance.read`, `finance.write`, `payments.record`
- `library.write`
- `cms.read`, `cms.write`, `cms.publish`
- `news.write`, `events.write`
- `research.write`
- `notifications.send`
- `reports.export`
- `audit.read`
- `settings.write`

Authorization rules:

- Super Admin: all permissions.
- Admin: all except `roles.assign` for Super Admin and destructive settings reserved to Super Admin.
- Students: implicit own-record scope; no admin permissions.
- Faculty: `attendance.write`, `assignments.write`, `assignments.grade`, `marks.write` only for courses they teach.
- Every admin list endpoint checks permission **and** optional department scope when `user_roles.department_id` is set.

### 8.4 Private files

Admission documents, assignment files, receipts, and student documents are stored privately. Download goes through `/api/v1/files/{id}` after an authorization check. Public CMS images may use signed or public CDN URLs.

## 9. Security

- TLS in deployment; HSTS at the proxy.
- Parameterised SQLAlchemy queries only.
- Output encoding in React; sanitize CMS HTML with an allowlist.
- CORS allowlist of the web origin.
- Rate limits: login 10/min/IP, public forms 5/min/IP, authenticated API 120/min/user.
- Upload limits: images 5 MB, documents 10 MB; allowlist MIME types; virus-scan hook optional.
- Secrets only in environment variables. `.env.example` has names, never real values.
- Audit log for login, permission change, admission decision, result publication, payment record, CMS publish, and data export.
- Never send password hashes, refresh tokens, other students’ data, or storage secrets to the frontend.
- Card data never touches this system. Gateway checkout is redirect or hosted fields owned by the provider.

## 10. Integrations

| Integration | Interface | Default without credentials |
| --- | --- | --- |
| PostgreSQL | SQLAlchemy | Required |
| Redis | Cache, rate limit, lockout, jobs | Required in Compose |
| Object storage | `StorageBackend` | Local disk or MinIO |
| Cloudinary | Same interface | Used when `CLOUDINARY_URL` is set |
| Email | `EmailBackend` | Mailpit / console |
| PDF | `PdfBackend` | Local renderer |
| Payments | `PaymentGateway` | `ManualGateway` records offline/DEMO payments; Razorpay adapter when keys exist |
| Maps | Public contact page | Placeholder embed until a real map URL is set in settings |
| Search | PostgreSQL full-text | `tsvector` on courses, departments, faculty, news, events |

Payment flow (later Razorpay): create `payments` row `pending` → gateway order → webhook verifies signature → `succeeded` → receipt PDF. Webhook is idempotent on gateway payment id.

## 11. SEO and public search

- Canonical SEO URLs listed in §6.1.
- Per-page `seo_title`, `seo_description`, `og_image_id` on CMS and catalogue records.
- `GET /sitemap.xml` and `GET /robots.txt` generated by the API from published content.
- JSON-LD: `CollegeOrUniversity` on home (name only, no invented address until settings are filled), `Course` on DEMO or real course pages, `NewsArticle`, `Event`.
- Image `width`/`height`, lazy loading, modern formats from storage transforms.
- Site search: `GET /api/v1/public/search?q=` across courses, departments, faculty, news, events.

## 12. Core workflows (must use real database records)

1. **Admission through enrolment.** Applicant registers → completes steps → submits → officer reviews → approve creates `student_profiles` + `enrollments` + student user role.
2. **Attendance.** Faculty opens a session for a course offering → marks records → student sees own attendance only.
3. **Assignment.** Faculty publishes assignment → student submits file/text → faculty grades → student sees own submission.
4. **Examination and results.** Officer schedules exam → faculty/officer enters marks → officer publishes results → student sees own published result.
5. **Fees and receipt.** Accounts issues invoice from fee structure → payment recorded (manual or gateway) → receipt PDF. Gateway interface remains if keys are missing.
6. **CMS publish.** Editor saves draft → publishes → public site shows the new content without a frontend deploy.
7. **Targeted notifications.** Staff sends to a user, role, programme, or department → rows in `notifications` + `notification_recipients` → student inbox.

## 13. What stays a placeholder

Until the institute supplies real content, these remain CMS-editable placeholders. Do not invent values.

| Area | Placeholder behaviour |
| --- | --- |
| History | Page body: “Institutional history will be published here.” |
| Leadership, Director, Chairman, Governing Body | Role titles only; names and photos empty or “Name to be announced” |
| Vision, Mission, Director/Chairman messages | Draft placeholder copy marked as unpublished institutional text |
| Accreditation and Recognition | “Accreditation details will be published when confirmed.” No fake badges |
| Rankings | Omit. Do not display ranking numbers |
| Official courses and programmes | Only DEMO catalogue rows, labelled DEMO, until official offerings are provided |
| Fees and scholarships | Admissions fees page: “Fee information will be published by the institute.” DEMO fee structures may exist for the finance workflow and must be labelled DEMO |
| Contact address, phone, email, map | Settings keys with values like `[Address placeholder]` |
| Department contacts | Empty or placeholder emails on DEMO departments |
| Logo | Wordmark placeholder |
| Testimonials and industry partners | DEMO quotes and DEMO partner names, or hidden if none |
| International admissions | Future-ready page: process to be announced |
| Accommodation and transportation | “Information will be published if applicable.” |
| Social links | Hidden until URLs are set |
| Razorpay | Interface present; checkout disabled until keys exist |

DEMO seed (development and staging only) may include labelled students, faculty, attendance, assignments, exams, invoices, news, and events so workflows can be demonstrated. Production seed must not load DEMO academic claims as if they were official.

## 14. Observability and operations

- Structured JSON logs with request id.
- `/api/health` checks process; `/api/health/ready` checks Postgres and Redis.
- Alembic migrations are the only schema path.
- Nightly `pg_dump` note in README; restore steps documented.
- Docker Compose for local; production compose or equivalent with env files.
- `DEVELOPMENT_PROGRESS.md` and `IMPLEMENTATION_STATUS.md` updated each implementation phase.

## 15. Testing expectations

| Kind | Scope |
| --- | --- |
| Unit | Services, permission checks, status transitions |
| API | Auth, envelopes, pagination, validation |
| Permission | Student cannot read another student; faculty scoped to assigned courses |
| DB integration | Migrations up/down, constraints |
| Workflow | The seven workflows in §12 |
| Component | Forms, filters, nav |
| E2E | Public apply, student login, admin CMS publish |

## 16. Related documents

- Database: `docs/database.md`
- API: `docs/api-contracts.md`
- Build order: `docs/implementation-roadmap.md`
- Source brief: `internal/project-brief.md`
