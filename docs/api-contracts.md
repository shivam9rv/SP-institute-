# SP Institute of Technology — REST API contracts

Base URL: `/api/v1`. OpenAPI UI: `/api/docs` outside production.

All JSON endpoints use the envelope in `architecture.md`. Timestamps are ISO-8601 UTC. IDs are UUID strings. List defaults: `page=1`, `page_size=20` (max 100).

Auth header: `Authorization: Bearer <access_token>`.  
Refresh: `httpOnly` cookie `spit_refresh` plus `X-CSRF-Token` on cookie-authenticated posts.

Common errors: `400 validation_error`, `401 unauthenticated`, `403 forbidden`, `404 not_found`, `409 conflict`, `423 locked`, `429 rate_limited`.

DEMO records include `"is_demo": true`. Clients must show a DEMO label.

Placeholder CMS fields may contain strings such as `[Address placeholder]`. Clients render them as-is.

---

## 1. Shared types

### Pagination meta

```json
{ "page": 1, "page_size": 20, "total": 42 }
```

### Public list item (course card)

```json
{
  "id": "uuid",
  "slug": "demo-btech-cse",
  "name": "DEMO B.Tech Computer Science",
  "level": "ug",
  "department": { "slug": "demo-cse", "name": "DEMO Computer Science" },
  "duration_months": 48,
  "study_mode": "full_time",
  "eligibility_summary": "DEMO eligibility text",
  "category": "engineering",
  "is_demo": true
}
```

---

## 2. Health

| Method | Path | Auth | Response |
| --- | --- | --- | --- |
| GET | `/api/health` | none | `{ "status": "ok" }` |
| GET | `/api/health/ready` | none | `{ "status": "ok", "postgres": true, "redis": true }` or 503 |

---

## 3. Auth

### POST `/auth/student/login`

Body: `{ "identifier": "SPIT2026DEMO001 or student@example.edu", "password": "..." }`  
`identifier` is student ID or email.

200:

```json
{
  "data": {
    "access_token": "jwt",
    "token_type": "bearer",
    "expires_in": 900,
    "user": { "id": "uuid", "full_name": "DEMO Student", "roles": ["student"], "portal": "student" }
  }
}
```

Sets refresh cookie. 401 invalid credentials. 423 locked. 403 email not verified.

### POST `/auth/staff/login`

Body: `{ "email": "...", "password": "..." }`  
Same token shape; `portal` is `staff`. Students cannot use this endpoint.

### POST `/auth/applicant/login`

Body: `{ "email": "...", "password": "..." }`  
Used by the admissions wizard after step 1.

### POST `/auth/refresh`

Cookie + CSRF. Rotates refresh token. Returns new access token.

### POST `/auth/logout`

Revokes current refresh session. Clears cookie.

### POST `/auth/password-reset/request`

Body: `{ "email": "..." }`  
Always 200 (no account enumeration). Sends email if the user exists.

### POST `/auth/password-reset/confirm`

Body: `{ "token": "...", "new_password": "..." }`

### POST `/auth/email-verification/confirm`

Body: `{ "token": "..." }`

### POST `/auth/email-verification/resend`

Auth required or `{ "email": "..." }` with rate limit.

### GET `/auth/me`

Auth. Returns user, roles, permissions, and linked `student_id` or `employee_id` when present.

### GET `/auth/sessions` / DELETE `/auth/sessions/{id}`

Auth. List or revoke own sessions. Staff with `users.write` may revoke another user’s sessions via admin routes.

---

## 4. Public site

Unauthenticated. Only `published` (and in-window) content. Drafts never leak.

### Site chrome

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/public/settings` | Public keys only: institute name, contact placeholders, hero headline, social URLs if set |
| GET | `/public/navigation` | Header, footer, important links |
| GET | `/public/announcements?placement=bar` | Active announcement bar items |
| GET | `/public/home` | Aggregated home payload: hero, introduction, programmes, departments, why choose, research, campus life, news, events, admission announcement, testimonials, partners, gallery, important links |

`GET /public/home` 200 `data` keys: `hero`, `introduction`, `programmes[]`, `departments[]`, `why_choose`, `research`, `campus_life`, `news[]`, `events[]`, `admission_announcement`, `testimonials[]`, `partners[]`, `gallery[]`, `important_links[]`. Hero headline defaults to `Building Knowledge. Inspiring Innovation. Shaping Tomorrow.` Hero CTAs: Explore Programmes → `/academics/programmes`, Apply Now → `/admissions/apply`, Discover Our Institute → `/about`.

### Pages

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/public/pages/{slug}` | `slug` may contain slashes, e.g. `about/history`. Returns title, sections, SEO, `is_placeholder` |
| GET | `/public/about` | Overview plus child page summaries |

Placeholder pages (`about/history`, `about/leadership`, `about/accreditation`, `admissions/fees`, and similar) return CMS content with `is_placeholder: true`. They must not include invented names, rankings, or official fees.

### Academics and course discovery

| Method | Path | Query |
| --- | --- | --- |
| GET | `/public/faculties` | pagination |
| GET | `/public/departments` | `faculty`, `q` |
| GET | `/public/departments/{slug}` | includes published programmes |
| GET | `/public/programmes` | `level`, `department`, `duration`, `study_mode`, `eligibility`, `category`, `q` |
| GET | `/public/programmes/{slug}` | detail + courses |
| GET | `/public/courses` | same filters as programmes |
| GET | `/public/courses/{slug}` | detail, modules, department, SEO |
| GET | `/public/academic-calendar` | published calendar entries from academic years/semesters |

`duration` is months or a named band (`lte_12`, `13_36`, `gte_48`). Empty filter results return `data: []`, not an error.

### Admissions (public)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/public/admissions/overview` | none | CMS + open cycle if any |
| GET | `/public/admissions/faqs` | none | |
| GET | `/public/admissions/dates` | none | Cycle open/close; no invented dates if none published |
| POST | `/public/admissions/register` | none | Step 1. Body: name, email, password, phone. Creates applicant user + draft application. Sends verification email |
| GET | `/public/admissions/applications/current` | applicant | Current draft or latest application |
| PATCH | `/public/admissions/applications/current` | applicant | Save steps 2–7. Body includes `step` and step payload |
| POST | `/public/admissions/applications/current/documents` | applicant | Multipart `document_type` + file |
| DELETE | `/public/admissions/applications/current/documents/{id}` | applicant | Draft or `documents_required` only |
| POST | `/public/admissions/applications/current/submit` | applicant | Step 8. Validates required fields and documents. Assigns `application_number`. Status `submitted` |
| GET | `/public/admissions/applications/{applicationNumber}` | applicant | Step 10 status. Own application only |
| GET | `/public/admissions/applications/{applicationNumber}/acknowledgement` | applicant | PDF download |

Step payloads:

- Step 2 personal: `date_of_birth`, `gender`, `nationality` (optional)
- Step 3 contact: `address_line`, `city`, `state`, `postal_code`, `country`
- Step 4 qualifications: array of `{ "exam": "", "board": "", "year": 2024, "score": "" }`
- Step 5 programme: `{ "programme_id": "uuid" }` — DEMO programmes only until official list exists
- Step 6 documents: handled by upload endpoints
- Step 7 review: GET current application

Payment is not part of submit. If a future application fee is enabled, create a `pending` payment through the gateway interface; never accept card fields.

### Research, campus, news, events

| Method | Path | Query / notes |
| --- | --- | --- |
| GET | `/public/research` | Overview CMS |
| GET | `/public/research/centres` | |
| GET | `/public/research/centres/{slug}` | |
| GET | `/public/research/projects` | `centre`, `q` |
| GET | `/public/research/projects/{slug}` | |
| GET | `/public/research/publications` | `year`, `q` |
| GET | `/public/research/faculty` | public faculty profiles |
| GET | `/public/research/faculty/{slug}` | |
| GET | `/public/campus` | overview |
| GET | `/public/campus/facilities` | `kind` |
| GET | `/public/campus/gallery` | |
| GET | `/public/news` | `category`, `q`, `featured` |
| GET | `/public/news/{slug}` | |
| GET | `/public/events` | `category`, `q`, `when=upcoming\|past` |
| GET | `/public/events/calendar` | `from`, `to` ISO dates |
| GET | `/public/events/{slug}` | |
| POST | `/public/events/{slug}/register` | Body: `full_name`, `email`. 409 if duplicate or full |

### Contact, newsletter, search, SEO

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/public/contact` | Settings placeholders + department contacts |
| POST | `/public/contact` | `kind`, `full_name`, `email`, `phone`, `message`, optional `department_id`. Rate limited |
| POST | `/public/newsletter` | `{ "email": "..." }` double opt-in |
| POST | `/public/newsletter/confirm` | `{ "token": "..." }` |
| GET | `/public/search` | `q` required, min 2 chars. Groups: courses, departments, faculty, news, events |
| GET | `/sitemap.xml` | Outside `/api/v1` allowed |
| GET | `/robots.txt` | Disallow `/student`, `/admin`, `/api` except public docs if desired |

---

## 5. Student portal

Prefix `/student`. Role `student`. Every query is scoped to `student_profiles.user_id = current_user`. Accessing another student’s id returns 404.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/student/dashboard` | Attendance %, upcoming assignments, latest published result, fee due, unread notifications. DEMO badge if profile `is_demo` |
| GET | `/student/profile` | Own profile |
| PATCH | `/student/profile` | Limited fields: phone, address. Cannot change student_id or programme |
| GET | `/student/attendance` | `course_offering_id`, `from`, `to`. View only. Includes percentage per course |
| GET | `/student/academics` | Programme, semester, enrolled courses, modules |
| GET | `/student/assignments` | `status` |
| GET | `/student/assignments/{id}` | Own offering only |
| POST | `/student/assignments/{id}/submissions` | Multipart body and/or file. 409 if closed |
| GET | `/student/examinations` | Upcoming and past for enrolled offerings |
| GET | `/student/results` | Published results only |
| GET | `/student/results/{id}` | Own published result |
| GET | `/student/fees` | Invoices, payments, scholarship awards. DEMO amounts labelled |
| GET | `/student/fees/invoices/{id}` | Own invoice |
| POST | `/student/fees/invoices/{id}/pay` | Starts gateway order if enabled; otherwise 409 `payment_gateway_unavailable` with instruction to pay via accounts |
| GET | `/student/fees/receipts/{id}` | PDF |
| GET | `/student/library` | Catalogue search `q` |
| GET | `/student/library/issues` | Own loans |
| GET | `/student/notifications` | `unread=true` optional |
| POST | `/student/notifications/{id}/read` | |
| POST | `/student/notifications/read-all` | |
| GET | `/student/support` | Own tickets |
| POST | `/student/support` | `{ "subject", "body" }` |
| GET | `/student/support/{id}` | Thread |
| POST | `/student/support/{id}/messages` | `{ "body" }` |
| GET | `/student/documents` | Own requests |
| POST | `/student/documents` | `{ "document_type", "purpose" }` |
| GET | `/student/documents/{id}/file` | When status `ready` |

Students cannot write attendance, marks, invoices, or CMS.

---

## 6. Admin portal

Prefix `/admin`. Staff portal token required. Each route lists the permission checked on the server.

### Dashboard and identity

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/admin/dashboard` | any staff | Metrics: applications by status, students, unpaid invoices, upcoming events, recent audit. Charts series included |
| GET | `/admin/users` | `users.read` |
| POST | `/admin/users` | `users.write` |
| PATCH | `/admin/users/{id}` | `users.write` | status, roles |
| POST | `/admin/users/{id}/roles` | `roles.assign` | Super Admin only for granting `super_admin` |
| GET | `/admin/roles` | `users.read` |
| GET | `/admin/audit-logs` | `audit.read` | filters: actor, action, entity_type, from, to |

### People and organisation

| Method | Path | Permission |
| --- | --- | --- |
| GET/POST | `/admin/students` | `students.read` / `students.write` |
| GET/PATCH | `/admin/students/{id}` | same |
| GET/POST | `/admin/faculty` | `faculty.read` / `faculty.write` |
| GET/PATCH | `/admin/faculty/{id}` | same |
| GET/POST | `/admin/departments` | `departments.write` for writes |
| GET/PATCH | `/admin/departments/{id}` | |
| GET/POST | `/admin/faculties` | `departments.write` |
| GET/POST | `/admin/programmes` | `programmes.write` |
| GET/PATCH | `/admin/programmes/{id}` | |
| GET/POST | `/admin/courses` | `courses.write` |
| GET/PATCH | `/admin/courses/{id}` | |
| PUT | `/admin/courses/{id}/modules` | replace module list |
| GET/POST | `/admin/academic-years` | `programmes.write` |
| GET/POST | `/admin/semesters` | |
| GET/POST | `/admin/course-offerings` | |
| POST | `/admin/enrollments` | `students.write` |

List filters: `q`, `status`, `department_id`, `is_demo`.

### Admissions

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/admin/admissions` | `admissions.read` | `status`, `cycle_id`, `programme_id`, `q` |
| GET | `/admin/admissions/{id}` | `admissions.read` | full application, documents, history |
| POST | `/admin/admissions/{id}/review` | `admissions.review` | sets `under_review` |
| POST | `/admin/admissions/{id}/request-documents` | `admissions.review` | `{ "note", "document_types": [] }` → `documents_required` |
| POST | `/admin/admissions/{id}/approve` | `admissions.decide` | creates student user/profile/enrolment |
| POST | `/admin/admissions/{id}/reject` | `admissions.decide` | `{ "note" }` |
| POST | `/admin/admissions/{id}/waitlist` | `admissions.decide` | |
| PATCH | `/admin/admissions/{id}/documents/{docId}` | `admissions.review` | accept/reject document |
| GET/POST | `/admin/admission-cycles` | `admissions.review` |

### Attendance, assignments, exams

| Method | Path | Permission |
| --- | --- | --- |
| GET/POST | `/admin/attendance/sessions` | `attendance.read` / `attendance.write` |
| GET | `/admin/attendance/sessions/{id}` | roster |
| PUT | `/admin/attendance/sessions/{id}/records` | `attendance.write` | `{ "records": [{ "student_id", "status" }] }` |
| GET/POST | `/admin/assignments` | `assignments.write` |
| PATCH | `/admin/assignments/{id}` | publish/close |
| GET | `/admin/assignments/{id}/submissions` | |
| PATCH | `/admin/submissions/{id}` | `assignments.grade` | marks, feedback |
| GET/POST | `/admin/examinations` | `exams.write` |
| POST | `/admin/examinations/{id}/subjects` | |
| PUT | `/admin/examination-subjects/{id}/marks` | `marks.write` |
| POST | `/admin/results/publish` | `results.publish` | `{ "semester_id", "examination_id" }` |

Faculty tokens succeed only for offerings they teach.

### Finance and library

| Method | Path | Permission |
| --- | --- | --- |
| GET/POST | `/admin/fee-structures` | `finance.read` / `finance.write` | DEMO flag required until official fees exist |
| POST | `/admin/invoices` | `finance.write` | issue from structure |
| GET | `/admin/invoices` | `finance.read` |
| POST | `/admin/payments` | `payments.record` | manual payment; no card fields |
| POST | `/admin/payments/{id}/receipt` | generate PDF |
| GET/POST | `/admin/scholarships` | `finance.write` |
| POST | `/admin/scholarship-awards` | |
| GET/POST | `/admin/library/books` | `library.write` |
| POST | `/admin/library/issues` | issue to student |
| POST | `/admin/library/issues/{id}/return` | |

### CMS, news, events, research

| Method | Path | Permission |
| --- | --- | --- |
| GET/PATCH | `/admin/settings` | `settings.write` | contact and institute placeholders |
| GET/POST | `/admin/pages` | `cms.read` / `cms.write` |
| GET/PATCH | `/admin/pages/{id}` | sections included |
| POST | `/admin/pages/{id}/publish` | `cms.publish` |
| POST | `/admin/pages/{id}/unpublish` | `cms.publish` |
| GET/POST | `/admin/media` | `cms.write` | multipart; `visibility` |
| GET/POST | `/admin/navigation` | `cms.write` |
| GET/POST | `/admin/announcements` | `cms.write` |
| GET/POST | `/admin/news` | `news.write` |
| PATCH | `/admin/news/{id}` | |
| POST | `/admin/news/{id}/publish` | may set `publish_at` for schedule |
| DELETE | `/admin/news/{id}` | soft delete |
| GET/POST | `/admin/events` | `events.write` |
| PATCH | `/admin/events/{id}` | |
| POST | `/admin/events/{id}/publish` | |
| DELETE | `/admin/events/{id}` | |
| GET | `/admin/events/{id}/registrations` | |
| GET/POST | `/admin/research/projects` | `research.write` |
| GET/POST | `/admin/research/publications` | `research.write` |
| GET/POST | `/admin/research/centres` | `research.write` |
| GET/POST | `/admin/faqs` | `cms.write` |
| GET/POST | `/admin/gallery` | `cms.write` |
| GET | `/admin/enquiries` | `cms.read` |
| PATCH | `/admin/enquiries/{id}` | status |

Publish makes the item visible on the matching public GET without a frontend deploy.

### Notifications, support, documents, reports

| Method | Path | Permission |
| --- | --- | --- |
| POST | `/admin/notifications` | `notifications.send` | `{ "title", "body", "audience_type", "audience_id" }` |
| GET | `/admin/notifications` | sent history |
| GET | `/admin/support` | staff with student access |
| PATCH | `/admin/support/{id}` | status, assign |
| POST | `/admin/support/{id}/messages` | |
| GET | `/admin/document-requests` | |
| PATCH | `/admin/document-requests/{id}` | status + optional file |
| GET | `/admin/reports/{report}` | `reports.export` | `report` = `admissions`, `attendance`, `results`, `fees`, `library` |
| GET | `/admin/reports/{report}/export` | `reports.export` | `format=csv\|pdf` plus same filters as the report |

Report query params: `from`, `to`, `department_id`, `programme_id`, `status`. Exports include a DEMO watermark when any row is DEMO.

---

## 7. Files

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/files/{mediaId}` | Owner, assigned staff, or public if `visibility=public` |
| POST | `/admin/media` | staff upload |

Private responses: `Content-Disposition: attachment`; no public CDN URL in student JSON except through this route.

---

## 8. Webhooks

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/webhooks/payments/razorpay` | Enabled only when gateway keys exist. Verify signature. Idempotent on `gateway_payment_id`. Never log card data |

Until keys exist, this route returns 404 and finance uses manual recording.

---

## 9. Rate limits and validation

- Login: 10/minute/IP
- Public POST (contact, newsletter, register, event register): 5/minute/IP
- Authenticated: 120/minute/user
- Uploads: images jpeg/png/webp ≤ 5 MB; documents pdf/jpeg/png ≤ 10 MB

Pydantic models reject unknown fields on write endpoints (`extra=forbid`).

---

## 10. Frontend mapping (implementation hint)

| UI action | API |
| --- | --- |
| Home load | `GET /public/home` |
| Course filters | `GET /public/courses?...` |
| Apply wizard save | `PATCH /public/admissions/applications/current` |
| Student login | `POST /auth/student/login` |
| Admin CMS publish | `POST /admin/pages/{id}/publish` then public GET shows content |
| Student attendance page | `GET /student/attendance` |
