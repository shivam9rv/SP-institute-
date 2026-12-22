# SP Institute of Technology — PostgreSQL design

Normalized schema for one database shared by the public site, student portal, and admin portal. Implement with SQLAlchemy 2 models and Alembic migrations. Do not invent institutional history, leadership, accreditation, rankings, official courses, or fees in seed data.

Conventions:

- Primary keys: `uuid` default `gen_random_uuid()` unless noted.
- Timestamps: `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
- Soft delete: `deleted_at timestamptz null` on catalogue, CMS, people, and content tables. Hard delete only for tokens and ephemeral rows.
- DEMO: `is_demo boolean not null default false` on seeded operational and catalogue rows.
- Money: `numeric(12,2)` plus `currency char(3) not null default 'INR'`.
- Status fields: PostgreSQL `text` + `CHECK` constraints (easier to migrate than enums).
- All foreign keys indexed.
- Public slugs unique among non-deleted rows.

Supporting tables beyond the brief’s entity list are included only where normalization or security requires them (sessions, tokens, faculties, CMS sections, settings, and similar).

## 1. Extensions

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

## 2. Identity and RBAC

### users

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| email | citext unique not null | Login identifier for staff and applicants |
| password_hash | text not null | Argon2id |
| full_name | text not null | |
| phone | text null | |
| status | text not null | `pending_verification`, `active`, `locked`, `disabled` |
| email_verified_at | timestamptz null | |
| last_login_at | timestamptz null | |
| failed_login_count | int not null default 0 | |
| locked_until | timestamptz null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: unique `email`; `status`; `locked_until`.

### roles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| code | text unique not null | `super_admin`, `admin`, `admission_officer`, `academic_administrator`, `examination_officer`, `accounts_officer`, `faculty`, `student`, `applicant` |
| name | text not null | Display name |
| description | text null | |

### permissions

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| code | text unique not null | e.g. `admissions.review` |
| description | text null | |

### user_roles

| Column | Type | Notes |
| --- | --- | --- |
| user_id | uuid FK users | |
| role_id | uuid FK roles | |
| department_id | uuid FK departments null | Optional scope |
| assigned_at | timestamptz not null default now() | |
| assigned_by | uuid FK users null | |

PK `(user_id, role_id, department_id)` with `department_id` coalesced via unique index on `(user_id, role_id, COALESCE(department_id, '00000000-0000-0000-0000-000000000000'))`.

### role_permissions

PK `(role_id, permission_id)`.

### refresh_sessions

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | Also JWT `sid` |
| user_id | uuid FK users | |
| token_hash | text unique not null | Hash of refresh token |
| portal | text not null | `student`, `staff`, `applicant` |
| user_agent | text null | |
| ip_address | inet null | |
| expires_at | timestamptz not null | |
| revoked_at | timestamptz null | |
| replaced_by | uuid FK refresh_sessions null | Rotation |

Indexes: `user_id`; `expires_at`.

### email_verification_tokens / password_reset_tokens

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid FK users | |
| token_hash | text unique not null | |
| expires_at | timestamptz not null | |
| used_at | timestamptz null | |

## 3. Organisation and people

### faculties

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text not null | DEMO until official |
| slug | text unique not null | |
| summary | text null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### departments

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| faculty_id | uuid FK faculties null | |
| name | text not null | |
| slug | text unique not null | |
| code | text unique not null | |
| summary | text null | |
| contact_email | text null | Placeholder allowed |
| contact_phone | text null | Placeholder allowed |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `faculty_id`; `slug`; GIN `to_tsvector` on `name || summary`.

### student_profiles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid unique FK users | |
| student_id | text unique not null | Login identifier |
| department_id | uuid FK departments null | |
| programme_id | uuid FK programmes null | |
| admission_application_id | uuid FK admission_applications null | |
| date_of_birth | date null | |
| gender | text null | |
| admission_year | int null | |
| status | text not null | `active`, `inactive`, `graduated`, `withdrawn`, `suspended` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `student_id`; `user_id`; `programme_id`; `status`.

### faculty_profiles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid unique FK users | |
| employee_id | text unique not null | |
| department_id | uuid FK departments null | |
| designation | text null | Placeholder allowed |
| bio | text null | |
| research_interests | text null | |
| public_slug | text unique null | Public research profile |
| is_public | boolean not null default false | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### academic_years

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text unique not null | e.g. `2026-27` |
| starts_on | date not null | |
| ends_on | date not null | |
| is_current | boolean not null default false | Partial unique: only one `is_current = true` |

### semesters

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| academic_year_id | uuid FK academic_years | |
| name | text not null | |
| sequence | int not null | |
| starts_on | date not null | |
| ends_on | date not null | |
| status | text not null | `planned`, `active`, `closed` |

Unique `(academic_year_id, sequence)`.

## 4. Catalogue

### programmes

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| department_id | uuid FK departments | |
| name | text not null | DEMO until official offerings exist |
| slug | text unique not null | |
| code | text unique not null | |
| level | text not null | `ug`, `pg`, `diploma`, `doctoral` |
| duration_months | int not null | |
| study_mode | text not null | `full_time`, `part_time`, `online`, `hybrid` |
| eligibility_summary | text null | |
| category | text null | Filter facet |
| overview | text null | |
| seo_title | text null | |
| seo_description | text null | |
| status | text not null | `draft`, `published`, `archived` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `(status, level, department_id, study_mode)`; `slug`; GIN full-text on name/overview.

### courses

A course is a teachable unit. A programme contains courses through `programme_courses`.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| department_id | uuid FK departments | |
| name | text not null | |
| slug | text unique not null | |
| code | text unique not null | |
| level | text not null | Same as programmes |
| duration_months | int null | |
| study_mode | text not null | |
| eligibility_summary | text null | |
| category | text null | |
| credits | numeric(5,2) null | |
| overview | text null | |
| seo_title | text null | |
| seo_description | text null | |
| status | text not null | `draft`, `published`, `archived` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `slug`; `(status, level, department_id, study_mode, category)`; GIN `pg_trgm` on `name`; GIN full-text.

### programme_courses

PK `(programme_id, course_id)`; `semester_sequence int null`; `is_required boolean not null default true`.

### course_modules

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| course_id | uuid FK courses | |
| title | text not null | |
| code | text null | |
| sequence | int not null | |
| summary | text null | |
| credits | numeric(5,2) null | |

Unique `(course_id, sequence)`.

### course_offerings

Teaches a course in a semester. Attendance, assignments, and exams hang off offerings.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| course_id | uuid FK courses | |
| semester_id | uuid FK semesters | |
| faculty_id | uuid FK faculty_profiles null | Primary instructor |
| section_code | text not null default 'A' | |
| status | text not null | `planned`, `open`, `closed` |

Unique `(course_id, semester_id, section_code)`.

### enrollments

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| student_id | uuid FK student_profiles | |
| programme_id | uuid FK programmes | |
| academic_year_id | uuid FK academic_years | |
| semester_id | uuid FK semesters null | |
| course_offering_id | uuid FK course_offerings null | Null = programme enrolment |
| status | text not null | `pending`, `active`, `completed`, `withdrawn`, `suspended` |
| enrolled_on | date not null | |

Unique `(student_id, programme_id, academic_year_id)` where `course_offering_id is null`.  
Unique `(student_id, course_offering_id)` where `course_offering_id is not null`.  
Indexes: `student_id`; `status`.

## 5. Admissions

### admission_cycles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text not null | |
| academic_year_id | uuid FK academic_years | |
| opens_at | timestamptz not null | |
| closes_at | timestamptz not null | |
| status | text not null | `draft`, `open`, `closed` |
| is_demo | boolean | |

### admission_applications

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| application_number | text unique null | Assigned on submit, e.g. `SPIT-ADM-2026-000123` |
| cycle_id | uuid FK admission_cycles | |
| applicant_user_id | uuid FK users | |
| programme_id | uuid FK programmes null | |
| status | text not null | See §12 |
| current_step | int not null default 1 | 1–10 |
| personal_json | jsonb not null default '{}' | Step 2; validated by Pydantic |
| contact_json | jsonb not null default '{}' | Step 3 |
| qualifications_json | jsonb not null default '[]' | Step 4 |
| submitted_at | timestamptz null | |
| decided_at | timestamptz null | |
| decided_by | uuid FK users null | |
| decision_note | text null | |
| is_demo | boolean | |

JSONB is limited to in-progress form snapshots. After submit, services copy key fields into typed columns if reporting needs them. Do not store payment card data here.

Indexes: `application_number`; `applicant_user_id`; `(status, cycle_id)`; `programme_id`.

### admission_documents

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| application_id | uuid FK admission_applications | |
| document_type | text not null | `photo`, `id_proof`, `marksheet`, `other` |
| media_id | uuid FK website_media | Private file |
| status | text not null | `uploaded`, `accepted`, `rejected`, `replacement_required` |
| review_note | text null | |

### application_status_events

Append-only history.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| application_id | uuid FK admission_applications | |
| from_status | text null | |
| to_status | text not null | |
| actor_user_id | uuid FK users null | |
| note | text null | |
| created_at | timestamptz not null default now() | |

## 6. Attendance, assignments, examinations

### attendance_sessions

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| course_offering_id | uuid FK course_offerings | |
| session_date | date not null | |
| starts_at | time null | |
| ends_at | time null | |
| topic | text null | |
| created_by | uuid FK users | |
| status | text not null | `open`, `closed` |

Unique `(course_offering_id, session_date, starts_at)`.

### attendance_records

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| session_id | uuid FK attendance_sessions | |
| student_id | uuid FK student_profiles | |
| status | text not null | `present`, `absent`, `late`, `excused` |
| marked_by | uuid FK users | |
| marked_at | timestamptz not null default now() | |

Unique `(session_id, student_id)`. Index `student_id`.

### assignments

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| course_offering_id | uuid FK course_offerings | |
| title | text not null | |
| instructions | text null | |
| due_at | timestamptz not null | |
| max_marks | numeric(6,2) not null | |
| status | text not null | `draft`, `published`, `closed` |
| created_by | uuid FK users | |
| deleted_at | timestamptz null | |

### assignment_submissions

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| assignment_id | uuid FK assignments | |
| student_id | uuid FK student_profiles | |
| body | text null | |
| media_id | uuid FK website_media null | |
| submitted_at | timestamptz null | |
| status | text not null | `draft`, `submitted`, `late`, `graded`, `returned` |
| marks | numeric(6,2) null | |
| feedback | text null | |
| graded_by | uuid FK users null | |
| graded_at | timestamptz null | |

Unique `(assignment_id, student_id)`.

### examinations

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| semester_id | uuid FK semesters | |
| name | text not null | |
| exam_type | text not null | `internal`, `midterm`, `endterm`, `practical` |
| starts_on | date not null | |
| ends_on | date not null | |
| status | text not null | `draft`, `scheduled`, `in_progress`, `completed`, `cancelled` |
| is_demo | boolean | |

### examination_subjects

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| examination_id | uuid FK examinations | |
| course_offering_id | uuid FK course_offerings | |
| exam_date | date not null | |
| starts_at | time null | |
| max_marks | numeric(6,2) not null | |
| pass_marks | numeric(6,2) not null | |

Unique `(examination_id, course_offering_id)`.

### student_marks

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| examination_subject_id | uuid FK examination_subjects | |
| student_id | uuid FK student_profiles | |
| marks_obtained | numeric(6,2) null | |
| grade | text null | |
| status | text not null | `draft`, `submitted`, `moderated` |
| entered_by | uuid FK users | |

Unique `(examination_subject_id, student_id)`.

### results

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| student_id | uuid FK student_profiles | |
| semester_id | uuid FK semesters | |
| examination_id | uuid FK examinations null | |
| sgpa | numeric(4,2) null | |
| cgpa | numeric(4,2) null | |
| status | text not null | `draft`, `published`, `withheld` |
| published_at | timestamptz null | |
| published_by | uuid FK users null | |

Unique `(student_id, semester_id, examination_id)`. Students may read only `published` rows for themselves.

## 7. Finance

Official fees are unknown. DEMO fee structures may exist for workflow testing and must be labelled DEMO. The public fees page stays a placeholder until the institute publishes figures.

### fee_structures

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| programme_id | uuid FK programmes | |
| academic_year_id | uuid FK academic_years | |
| name | text not null | |
| status | text not null | `draft`, `active`, `archived` |
| is_demo | boolean | |

### fee_components

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| fee_structure_id | uuid FK fee_structures | |
| name | text not null | |
| amount | numeric(12,2) not null | |
| due_on | date null | |

### scholarships

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text not null | |
| description | text null | Public page may stay placeholder |
| amount | numeric(12,2) null | |
| status | text not null | `draft`, `published`, `archived` |
| is_demo | boolean | |

### scholarship_awards

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| scholarship_id | uuid FK scholarships | |
| student_id | uuid FK student_profiles | |
| academic_year_id | uuid FK academic_years | |
| amount | numeric(12,2) not null | |
| status | text not null | `awarded`, `revoked` |

### invoices

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| invoice_number | text unique not null | |
| student_id | uuid FK student_profiles | |
| fee_structure_id | uuid FK fee_structures null | |
| academic_year_id | uuid FK academic_years | |
| issue_date | date not null | |
| due_date | date not null | |
| total_amount | numeric(12,2) not null | |
| amount_paid | numeric(12,2) not null default 0 | |
| status | text not null | `draft`, `issued`, `partially_paid`, `paid`, `overdue`, `cancelled`, `waived` |
| is_demo | boolean | |

### invoice_lines

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| invoice_id | uuid FK invoices | |
| description | text not null | |
| amount | numeric(12,2) not null | |

### payments

Never store card number, CVV, expiry, or track data.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| invoice_id | uuid FK invoices | |
| student_id | uuid FK student_profiles | |
| amount | numeric(12,2) not null | |
| method | text not null | `manual`, `gateway` |
| gateway | text null | `razorpay` when enabled |
| gateway_order_id | text unique null | |
| gateway_payment_id | text unique null | |
| status | text not null | `pending`, `succeeded`, `failed`, `refunded` |
| paid_at | timestamptz null | |
| recorded_by | uuid FK users null | |
| raw_webhook_id | text null | Idempotency, not card data |

### payment_receipts

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| payment_id | uuid unique FK payments | |
| receipt_number | text unique not null | |
| media_id | uuid FK website_media null | PDF |
| issued_at | timestamptz not null default now() | |

## 8. Library

### library_books

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| isbn | text null | |
| title | text not null | |
| authors | text not null | |
| publisher | text null | |
| copies_total | int not null | |
| copies_available | int not null | |
| status | text not null | `available`, `unavailable`, `archived` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `isbn`; GIN `pg_trgm` on `title`.

### book_issues

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| book_id | uuid FK library_books | |
| student_id | uuid FK student_profiles | |
| issued_at | timestamptz not null | |
| due_at | timestamptz not null | |
| returned_at | timestamptz null | |
| status | text not null | `issued`, `overdue`, `returned`, `lost` |
| issued_by | uuid FK users | |

Index `(student_id, status)`.

## 9. CMS, news, events, research

### site_settings

Key-value for placeholders and institute chrome.

| Column | Type | Notes |
| --- | --- | --- |
| key | text PK | e.g. `contact.address`, `contact.phone`, `contact.email`, `contact.map_embed_url`, `hero.headline` |
| value | text not null | Placeholder strings allowed |
| updated_by | uuid FK users null | |
| updated_at | timestamptz not null | |

Seed contact keys with editable placeholders, not invented addresses.

### website_pages

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| slug | text unique not null | Matches public path without leading slash, e.g. `about/history` |
| title | text not null | |
| nav_label | text null | |
| template | text not null | `standard`, `home`, `listing` |
| status | text not null | `draft`, `scheduled`, `published`, `archived` |
| publish_at | timestamptz null | |
| seo_title | text null | |
| seo_description | text null | |
| og_image_id | uuid FK website_media null | |
| is_placeholder | boolean not null default false | True for history, leadership, accreditation, fees |
| deleted_at | timestamptz null | |

### website_page_sections

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| page_id | uuid FK website_pages | |
| key | text not null | e.g. `hero`, `introduction`, `why_choose` |
| heading | text null | |
| body | text null | Sanitized HTML or markdown |
| media_id | uuid FK website_media null | |
| sort_order | int not null | |
| extra_json | jsonb not null default '{}' | Button labels/URLs |

Unique `(page_id, key)`.

### website_media

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| storage_key | text unique not null | |
| url | text null | Public CDN URL if public |
| mime_type | text not null | |
| byte_size | int not null | |
| width | int null | |
| height | int null | |
| alt_text | text null | |
| visibility | text not null | `public`, `private` |
| uploaded_by | uuid FK users null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### navigation_items

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| menu | text not null | `header`, `footer`, `important_links` |
| label | text not null | |
| href | text not null | |
| parent_id | uuid FK navigation_items null | |
| sort_order | int not null | |
| is_visible | boolean not null default true | |

### announcements

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text not null | |
| body | text null | |
| href | text null | |
| placement | text not null | `bar`, `home`, `admissions` |
| status | text not null | `draft`, `published`, `archived` |
| starts_at | timestamptz null | |
| ends_at | timestamptz null | |
| is_demo | boolean | |

### news_categories / event_categories

`id`, `name`, `slug` unique.

### news_articles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| category_id | uuid FK news_categories null | |
| title | text not null | |
| slug | text unique not null | |
| excerpt | text null | |
| body | text not null | |
| cover_media_id | uuid FK website_media null | |
| status | text not null | `draft`, `scheduled`, `published`, `archived` |
| publish_at | timestamptz null | |
| published_at | timestamptz null | |
| is_featured | boolean not null default false | |
| seo_title | text null | |
| seo_description | text null | |
| author_id | uuid FK users null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `slug`; `(status, published_at desc)`; GIN full-text.

### events

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| category_id | uuid FK event_categories null | |
| title | text not null | |
| slug | text unique not null | |
| summary | text null | |
| body | text null | |
| venue | text null | Placeholder allowed |
| starts_at | timestamptz not null | |
| ends_at | timestamptz null | |
| registration_required | boolean not null default false | |
| capacity | int null | |
| cover_media_id | uuid FK website_media null | |
| status | text not null | `draft`, `scheduled`, `published`, `cancelled`, `completed` |
| publish_at | timestamptz null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

Indexes: `slug`; `(status, starts_at)`.

### event_registrations

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| event_id | uuid FK events | |
| user_id | uuid FK users null | |
| full_name | text not null | |
| email | text not null | |
| status | text not null | `registered`, `cancelled`, `attended` |

Unique `(event_id, email)`.

### research_centres

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text not null | DEMO until official |
| slug | text unique not null | |
| summary | text null | |
| department_id | uuid FK departments null | |
| status | text not null | `draft`, `published`, `archived` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### research_projects

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| centre_id | uuid FK research_centres null | |
| title | text not null | |
| slug | text unique not null | |
| summary | text null | |
| status | text not null | `draft`, `published`, `archived` |
| lead_faculty_id | uuid FK faculty_profiles null | |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### research_publications

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text not null | |
| slug | text unique not null | |
| abstract | text null | |
| venue | text null | |
| published_year | int null | |
| doi | text null | |
| project_id | uuid FK research_projects null | |
| status | text not null | `draft`, `published`, `archived` |
| is_demo | boolean | |
| deleted_at | timestamptz null | |

### publication_authors

PK `(publication_id, faculty_id)`; `author_order int not null`.

### campus_facilities

Supports campus pages (labs, library, sports, and similar) without hardcoding.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| kind | text not null | `infrastructure`, `laboratory`, `library`, `computer`, `sports`, `club`, `accommodation`, `transport` |
| name | text not null | |
| slug | text unique not null | |
| summary | text null | |
| status | text not null | `draft`, `published`, `archived` |
| is_placeholder | boolean | True for accommodation/transport until confirmed |
| is_demo | boolean | |

### gallery_items

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| media_id | uuid FK website_media | |
| caption | text null | |
| album | text null | |
| sort_order | int not null | |
| status | text not null | `draft`, `published` |
| is_demo | boolean | |

### testimonials / partners

DEMO-only home content: `name`, `quote` or `logo_media_id`, `status`, `is_demo`, `sort_order`. Partner names must be DEMO labels, not invented real companies presented as official partners.

### faqs

`id`, `topic` (`admissions`, `academics`, `general`), `question`, `answer`, `sort_order`, `status`, `is_demo`.

## 10. Communications and support

### notifications

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text not null | |
| body | text not null | |
| audience_type | text not null | `user`, `role`, `programme`, `department`, `all_students` |
| audience_id | uuid null | |
| created_by | uuid FK users | |
| created_at | timestamptz not null default now() | |

### notification_recipients

| Column | Type | Notes |
| --- | --- | --- |
| notification_id | uuid FK notifications | |
| user_id | uuid FK users | |
| read_at | timestamptz null | |

PK `(notification_id, user_id)`. Index `(user_id, read_at)`.

### newsletter_subscriptions

`id`, `email` unique, `status` (`pending`, `confirmed`, `unsubscribed`), `confirm_token_hash`, `created_at`.

### contact_enquiries

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| kind | text not null | `general`, `admissions`, `department`, `feedback` |
| department_id | uuid FK departments null | |
| full_name | text not null | |
| email | text not null | |
| phone | text null | |
| message | text not null | |
| status | text not null | `new`, `in_progress`, `resolved`, `spam` |
| created_at | timestamptz not null default now() | |

### support_tickets

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| student_id | uuid FK student_profiles | |
| subject | text not null | |
| body | text not null | |
| status | text not null | `open`, `in_progress`, `waiting_on_student`, `resolved`, `closed` |
| assigned_to | uuid FK users null | |

### support_ticket_messages

`id`, `ticket_id`, `author_id`, `body`, `created_at`.

### document_requests

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| student_id | uuid FK student_profiles | |
| document_type | text not null | `bonafide`, `transcript`, `id_card`, `other` |
| purpose | text null | |
| status | text not null | `requested`, `in_progress`, `ready`, `collected`, `rejected` |
| media_id | uuid FK website_media null | Issued file |
| handled_by | uuid FK users null | |

## 11. Audit

### audit_logs

Append-only. No updates or deletes from application code.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| actor_user_id | uuid FK users null | |
| action | text not null | e.g. `admissions.decide` |
| entity_type | text not null | |
| entity_id | uuid null | |
| ip_address | inet null | |
| metadata_json | jsonb not null default '{}' | No secrets, no card data |
| created_at | timestamptz not null default now() | |

Indexes: `(entity_type, entity_id)`; `actor_user_id`; `created_at desc`; `action`.

## 12. Status fields

| Table | Field | Allowed values |
| --- | --- | --- |
| users | status | `pending_verification`, `active`, `locked`, `disabled` |
| student_profiles | status | `active`, `inactive`, `graduated`, `withdrawn`, `suspended` |
| programmes, courses | status | `draft`, `published`, `archived` |
| course_offerings | status | `planned`, `open`, `closed` |
| enrollments | status | `pending`, `active`, `completed`, `withdrawn`, `suspended` |
| semesters | status | `planned`, `active`, `closed` |
| admission_cycles | status | `draft`, `open`, `closed` |
| admission_applications | status | `draft`, `submitted`, `under_review`, `documents_required`, `approved`, `rejected`, `waitlisted` |
| admission_documents | status | `uploaded`, `accepted`, `rejected`, `replacement_required` |
| attendance_sessions | status | `open`, `closed` |
| attendance_records | status | `present`, `absent`, `late`, `excused` |
| assignments | status | `draft`, `published`, `closed` |
| assignment_submissions | status | `draft`, `submitted`, `late`, `graded`, `returned` |
| examinations | status | `draft`, `scheduled`, `in_progress`, `completed`, `cancelled` |
| student_marks | status | `draft`, `submitted`, `moderated` |
| results | status | `draft`, `published`, `withheld` |
| fee_structures | status | `draft`, `active`, `archived` |
| invoices | status | `draft`, `issued`, `partially_paid`, `paid`, `overdue`, `cancelled`, `waived` |
| payments | status | `pending`, `succeeded`, `failed`, `refunded` |
| scholarships | status | `draft`, `published`, `archived` |
| scholarship_awards | status | `awarded`, `revoked` |
| library_books | status | `available`, `unavailable`, `archived` |
| book_issues | status | `issued`, `overdue`, `returned`, `lost` |
| website_pages | status | `draft`, `scheduled`, `published`, `archived` |
| announcements | status | `draft`, `published`, `archived` |
| news_articles | status | `draft`, `scheduled`, `published`, `archived` |
| events | status | `draft`, `scheduled`, `published`, `cancelled`, `completed` |
| event_registrations | status | `registered`, `cancelled`, `attended` |
| research_* | status | `draft`, `published`, `archived` |
| contact_enquiries | status | `new`, `in_progress`, `resolved`, `spam` |
| support_tickets | status | `open`, `in_progress`, `waiting_on_student`, `resolved`, `closed` |
| document_requests | status | `requested`, `in_progress`, `ready`, `collected`, `rejected` |
| newsletter_subscriptions | status | `pending`, `confirmed`, `unsubscribed` |

Admission transitions (enforced in services):

- `draft` → `submitted`
- `submitted` → `under_review`
- `under_review` → `documents_required` \| `approved` \| `rejected` \| `waitlisted`
- `documents_required` → `submitted` (after replacement upload)
- `waitlisted` → `approved` \| `rejected`
- `approved` creates student profile and enrolment; application stays `approved`

## 13. Relationships (summary)

- `users` 1—1 `student_profiles` / `faculty_profiles`
- `users` M—N `roles` through `user_roles`; `roles` M—N `permissions` through `role_permissions`
- `faculties` 1—N `departments` 1—N `programmes` and `courses`
- `programmes` M—N `courses` through `programme_courses`
- `courses` 1—N `course_modules`; `courses` 1—N `course_offerings` (per semester)
- `student_profiles` 1—N `enrollments`
- `admission_applications` 1—N `admission_documents` and `application_status_events`
- `course_offerings` 1—N `attendance_sessions` 1—N `attendance_records`
- `course_offerings` 1—N `assignments` 1—N `assignment_submissions`
- `examinations` 1—N `examination_subjects` 1—N `student_marks`
- `student_profiles` 1—N `results`, `invoices`, `book_issues`, `support_tickets`, `document_requests`
- `invoices` 1—N `payments` 1—1 `payment_receipts`
- `website_pages` 1—N `website_page_sections`
- `events` 1—N `event_registrations`
- `notifications` 1—N `notification_recipients`

## 14. Indexing rules

Create at minimum:

1. Every foreign key.
2. Unique business keys: emails, student_id, slugs, application_number, invoice_number, receipt_number.
3. List filters: `(status, published_at)`, `(status, starts_at)`, `(student_id, status)`.
4. Full-text GIN on courses, programmes, departments, faculty public bios, news, events.
5. `pg_trgm` on course and book titles for typeahead.
6. Partial indexes: `WHERE deleted_at IS NULL` on public catalogue and CMS tables.
7. Partial unique: one current academic year.

Soft-deleted rows stay out of public queries via repository filters.

## 15. Seed rules

Development seed order: roles and permissions → Super Admin (credentials from env, documented as DEMO) → site settings placeholders → DEMO faculty/department/programme/course → DEMO academic year → DEMO student → sample workflow rows → CMS placeholder pages (`is_placeholder = true`) → DEMO news/events.

Never seed:

- Invented founding year, leadership names, accreditation, or rankings
- Official fee amounts presented as real
- Warwick content

## 16. ER diagram

```mermaid
erDiagram
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : assigned
  roles ||--o{ role_permissions : grants
  permissions ||--o{ role_permissions : in
  users ||--o{ refresh_sessions : opens
  users ||--o| student_profiles : "student"
  users ||--o| faculty_profiles : "faculty"

  faculties ||--o{ departments : contains
  departments ||--o{ programmes : offers
  departments ||--o{ courses : owns
  departments ||--o{ faculty_profiles : employs
  programmes ||--o{ programme_courses : includes
  courses ||--o{ programme_courses : listed_in
  courses ||--o{ course_modules : composed_of
  courses ||--o{ course_offerings : offered_as
  academic_years ||--o{ semesters : contains
  semesters ||--o{ course_offerings : schedules
  faculty_profiles ||--o{ course_offerings : teaches

  academic_years ||--o{ admission_cycles : hosts
  admission_cycles ||--o{ admission_applications : receives
  users ||--o{ admission_applications : applies
  programmes ||--o{ admission_applications : target
  admission_applications ||--o{ admission_documents : attaches
  admission_applications ||--o{ application_status_events : history
  admission_applications ||--o| student_profiles : becomes

  student_profiles ||--o{ enrollments : holds
  programmes ||--o{ enrollments : programme_enrolment
  course_offerings ||--o{ enrollments : course_enrolment

  course_offerings ||--o{ attendance_sessions : meets
  attendance_sessions ||--o{ attendance_records : marks
  student_profiles ||--o{ attendance_records : attended

  course_offerings ||--o{ assignments : sets
  assignments ||--o{ assignment_submissions : receives
  student_profiles ||--o{ assignment_submissions : submits

  semesters ||--o{ examinations : schedules
  examinations ||--o{ examination_subjects : includes
  course_offerings ||--o{ examination_subjects : examined
  examination_subjects ||--o{ student_marks : scored
  student_profiles ||--o{ student_marks : earns
  student_profiles ||--o{ results : receives
  semesters ||--o{ results : for_semester

  programmes ||--o{ fee_structures : priced_by
  academic_years ||--o{ fee_structures : for_year
  fee_structures ||--o{ fee_components : splits
  student_profiles ||--o{ invoices : billed
  invoices ||--o{ invoice_lines : lines
  invoices ||--o{ payments : paid_by
  payments ||--o| payment_receipts : receipt
  scholarships ||--o{ scholarship_awards : awarded
  student_profiles ||--o{ scholarship_awards : receives

  library_books ||--o{ book_issues : loaned
  student_profiles ||--o{ book_issues : borrows

  website_pages ||--o{ website_page_sections : sections
  website_media ||--o{ website_page_sections : media
  news_categories ||--o{ news_articles : groups
  event_categories ||--o{ events : groups
  events ||--o{ event_registrations : registrations
  research_centres ||--o{ research_projects : hosts
  research_projects ||--o{ research_publications : outputs
  research_publications ||--o{ publication_authors : written_by
  faculty_profiles ||--o{ publication_authors : author

  notifications ||--o{ notification_recipients : delivered
  users ||--o{ notification_recipients : inbox
  student_profiles ||--o{ support_tickets : opens
  support_tickets ||--o{ support_ticket_messages : thread
  student_profiles ||--o{ document_requests : requests
  users ||--o{ audit_logs : actor
```

## 17. Migration policy

- One Alembic revision per logical change.
- Autogenerate is a starting point; review indexes and CHECK constraints by hand.
- Destructive changes require a data migration note in the revision docstring.
- Application startup does not auto-create tables; Compose runs `alembic upgrade head` before the API.
