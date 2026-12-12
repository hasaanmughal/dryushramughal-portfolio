# API contracts

Booking input UX update (2026-12-12): API contracts do not change. Country selector and display timezone are client preferences; clients still submit only contact_phone as an international-format string and starts_at as the selected UTC instant. Visit date queries remain clinic-local even when slots are displayed in another zone. The UI checks possible number length/country prefix and normalizes national trunk prefixes; server still applies its existing bounded phone-character schema. No phone verification/SMS is implied.

## Owner amendment: mandatory guest email verification

2026-12-12. See [BOOKING_EMAIL.md](BOOKING_EMAIL.md). Earlier optional-email contracts below are superseded for guest bookings only. POST `/api/v1/appointments/email/request` accepts strict `{email,turnstile_token}`, returns 202 `{data:{id,expires_in:600,resend_after:60}}` after provider acceptance. POST `/api/v1/appointments/email/verify` accepts strict `{email,id,code}` (six-digit string preserving leading zeros), returns `{data:{proof}}` only after valid, unexpired, attempt-limited verification. Responses use private/no-store headers. No code, email or internal hash is returned. Origin checks apply; no patient login is created.

POST `/api/v1/appointments` now requires non-null `contact_email`, UUID `email_verification_id` and 64-character hex `email_verification_proof` in addition to prior fields, fresh Turnstile and Idempotency-Key. Internal hash fields remain forbidden by strict schema. SQL consumes verification with the successful transaction; failed slot allocation preserves it. A proof cannot authorize another idempotency key. Staff walk-ins keep their existing optional-email contract. Codes/proofs are memory-only and must never go in URLs, analytics or logs. Email-disabled/provider errors block guest submission.

New safe errors: EMAIL_UNAVAILABLE (503), INVALID_EMAIL_CODE (400), EMAIL_VERIFICATION_REQUIRED (400), RATE_LIMITED (429 with Retry-After:60 for code requests). SQL service-only RPCs request_booking_email/verify_booking_email/invalidate_booking_email never grant public/staff access or return codes. New migration 006 and verification script are manual, once-only hosted steps.

## Implemented Phase 4 scheduling

Expiry update: requested appointments automatically cancel after 24h at the next scheduling access, with `expired` history events. Availability and appointment RPCs process expiry under the global lock; authenticated staff GETs invoke the active-staff-only `expire_appointment_requests()` RPC before reading. Confirmed appointments do not expire. Processing is bounded (500/call) and lazy; no exact wall-clock job is implied. Existing API response shapes are unchanged. Apply migration 005 after 004 before using these updated handlers. Expiry does not create a public cancellation/lookup endpoint or grant reference-based access.

All mutations require JSON, exact Origin and <=8 KiB bodies. Guest/staff appointment writes default off at both application and database layers. Public slot reads contain UTC intervals and timezone only, never contacts. Staff endpoints require current active doctor/receptionist; availability mutations require doctor. All scheduling responses are private/no-store/no-referrer/noindex. See SCHEDULING.md for transaction rules, approval gates and operational limits.

| Route                                          | Input                                                             | Output                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| GET /api/v1/availability                       | clinicId UUID, serviceId UUID, date YYYY-MM-DD                    | `{data:{timezone,slots:[{starts_at,ends_at}]}}`                                     |
| GET /api/v1/admin/availability/slots           | Same; authorized staff lead-time rules                            | Same safe slots envelope                                                            |
| POST /api/v1/appointments                      | Idempotency-Key UUID; snake_case booking fields + turnstile_token | 201 `{data:{reference,status,starts_at,ends_at}}`; requested, not confirmed         |
| GET /api/v1/admin/appointments                 | page>=0, optional status/clinicId/date/timezone; 25/page          | `{data:{items:[...],hasMore}}`; minimum scheduling contacts, no request hashes/keys |
| POST /api/v1/admin/appointments                | Staff walk-in; booking fields without token, Idempotency-Key      | 201 minimal confirmed receipt                                                       |
| GET /api/v1/admin/appointments/:id             | UUID                                                              | Same list envelope, filtered to the ID                                              |
| PATCH /api/v1/admin/appointments/:id           | `{status,expected_updated_at}`                                    | `{data:{id,status,updated_at}}`                                                     |
| POST /api/v1/admin/appointments/:id/reschedule | `{clinic_id,service_id,starts_at,expected_updated_at}`            | `{data:{id,status,starts_at,ends_at,updated_at}}`                                   |
| GET /api/v1/admin/appointments/:id/events      | UUID                                                              | `{data:{items:[event...]}}`, at most 100                                            |
| GET /api/v1/admin/availability/:kind           | kind=rules or exceptions, page>=0; 25/page                        | `{data:{items:[...],hasMore}}`                                                      |
| POST /api/v1/admin/availability/:kind          | Full strict rule/exception fields                                 | 201 `{data:record}`                                                                 |
| PUT /api/v1/admin/availability/:kind/:id       | `{content:{...full fields},expected_updated_at}`                  | 200 `{data:record}`                                                                 |
| DELETE /api/v1/admin/availability/:kind/:id    | `{expected_updated_at}`                                           | `{data:{deleted:true}}`                                                             |

Booking fields: clinic_id/service_id UUID, starts_at offset ISO, contact_name 1–160, phone 7–32 phone characters, optional nullable email<=254. Rule fields: clinic_id, weekday0–6, local_start/local_end HH:mm[:ss], slot_minutes5–480, active boolean. Exception fields: clinic_id, local_date, closed boolean, nullable interval/slot_minutes; all null when closed, complete valid interval otherwise. Unknown fields are rejected. API routes delegate to domain handlers and transactional SQL; browser end times/status/roles are never trusted.

Codes: VALIDATION_ERROR400, VERIFICATION_FAILED400, UNAUTHORIZED401, FORBIDDEN403, NOT_FOUND404, CONFLICT409 (stale revision/configuration conflict), IDEMPOTENCY_CONFLICT409, SLOT_UNAVAILABLE409, RATE_LIMITED429 with Retry-After900, BOOKING_DISABLED/SETUP_REQUIRED/SERVICE_UNAVAILABLE503. Availability edits cannot silently cancel appointments. A reference does not authorize lookup or cancellation. An identical idempotent retry returns the original receipt, not a live status view. The date filter uses clinic-local midnight boundaries in PostgreSQL (default Asia/Karachi); row display uses the appointment's timezone snapshot.

Staff authentication, public content/CMS and Phase 4 scheduling are implemented. Appointment writes remain disabled pending setup and approval. Inquiries/notifications are Phase 5; real patient use remains blocked.

Frontend workstream: /about, /services, /blog, /contact, /faq and /privacy are page routes, distinct from /api/v1 routes. They read eligible public content through existing server repositories; no API contract or permission changed. Contact buttons use published tel/mail/map destinations. No appointment/inquiry/newsletter submission endpoint was added. Client CMS validation supplements the existing server schemas, never substitutes for them.

Supporting pages: /resources, /case-studies, /publications, /publications/:id, /services/:id, /clinics and /testimonials are also pages, not new APIs. Public UUID details use the anonymous repository and return 404 for invalid/hidden/missing records. /admin/guide is active-staff only; /admin/content/:resource/:id/preview is doctor-only and reads the existing GET record endpoint. The dashboard uses existing GET list requests with limit=5, explicitly labels bounded counts, and never reads appointments or private contact rows. Case-study CRUD/classification remains unimplemented; no new schema or API is implied by its designed landing page.

## Implemented staff authentication

All responses use private no-store caching. Errors are `{ "error": { "code": "...", "message": "Safe message" } }`. Auth never returns access/refresh tokens or private provider errors in JSON. Mutations require an exact configured Origin; missing/mismatched Origin returns 403. Login and invitation bodies must be application/json and at most 8 KiB; unknown fields are rejected. Unsupported methods receive the framework's 405 response.

| Route                           | Request                                                                                       | Success                                                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| POST /api/v1/auth/login         | `{ "email": "staff@example.com", "password": "..." }`; email <=254 characters, password 1–128 | 200 `{ "data": { "id": "UUID", "role": "doctor or receptionist", "active": true } }` plus HttpOnly session cookies |
| POST /api/v1/auth/accept-invite | `{ "tokenHash": "56 lowercase hex characters", "password": "12–128 characters" }`             | 200 same safe staff profile/cookies; provider verifies invite type only                                            |
| POST /api/v1/auth/logout        | No body required; Origin required; also available to revoked/unprovisioned accounts           | 200 `{ "data": { "signedOut": true } }`; provider local-session logout and cookie deletion                         |
| GET /api/v1/admin/session       | Session cookies; no anonymous or inactive access                                              | 200 safe staff profile after authoritative Auth getUser + current RLS staff lookup                                 |

Errors: VALIDATION_ERROR 400; UNAUTHORIZED 401 (invalid credentials/invite or missing/expired session); FORBIDDEN 403 (CSRF or inactive/unprovisioned staff); RATE_LIMITED 429 with Retry-After: 60; SERVICE_UNAVAILABLE 503 (configuration/provider/database failure). Login maps authenticated-but-unprovisioned accounts to a generic 401 so it does not reveal staff membership. Invitation validity and token expiry are enforced by Supabase. Failed mutations clear local pending session cookies. Logout provider failure returns 503 even when local cookies have been removed.

No signup, invitation-generation, role-assignment, staff-list or patient endpoint is exposed. Invitation creation is a trusted local operator command described in [AUTH.md](AUTH.md). Authorization helpers accept permitted roles; the doctor-only /admin/access page denies receptionist access independently of UI link visibility.

## Implemented public content and doctor CMS

Resource names: `profile`, `qualifications`, `experiences`, `clinics`, `services`, `articles`, `publications`, `testimonials`. Unknown names return 404. Fields use database snake_case. Exact schemas are in `src/features/profile/schemas.ts`, `src/features/clinics/schema.ts` and `src/features/content/{service-schema,editorial-schemas}.ts`; see [CMS.md](CMS.md) for field behavior and operations.

| Route                                      | Request                                                                          | Success                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| GET /api/v1/content/:resource              | Optional page 0–10000, limit 1–50 (default 20)                                   | 200 `{data:{items:[...],hasMore:boolean}}`; published eligible content only |
| GET /api/v1/clinics or /services           | Public aliases; same pagination                                                  | Same list envelope                                                          |
| GET /api/v1/admin/content/:resource        | Active doctor; same pagination                                                   | 200 list including drafts                                                   |
| GET /api/v1/admin/content/:resource/:id    | Active doctor; UUID                                                              | 200 `{data:record}` or 404                                                  |
| POST /api/v1/admin/content/:resource       | Doctor, exact Origin, JSON content fields only                                   | 201 `{data:record}`                                                         |
| PUT /api/v1/admin/content/:resource/:id    | Doctor, Origin; `{content:{...full fields},expected_updated_at:"ISO timestamp"}` | 200 `{data:record}`; stale revision 409                                     |
| DELETE /api/v1/admin/content/:resource/:id | Doctor, Origin; `{expected_updated_at:"ISO timestamp"}`                          | 200 `{data:{deleted:true}}`; stale revision 409                             |
| GET /api/v1/admin/media                    | Doctor; optional page 0–10000; 50/page                                           | 200 `{data:{items:[{name,url}],hasMore}}`                                   |
| POST /api/v1/admin/media                   | Doctor, Origin; multipart exactly file and publicProfessionalAsset=true          | 201 `{data:{name,url}}`; JPEG/PNG/WebP <=5 MiB                              |
| DELETE /api/v1/admin/media                 | Doctor, Origin; JSON `{name:"UUID.extension"}`                                   | 200 `{data:{deleted:true}}`; referenced profile photo 409                   |

Records return validated content fields plus id/created_at/updated_at; server-managed singleton and parent IDs are excluded. The server resolves the parent profile for qualifications/experience. Public reads always use anonymous RLS, regardless of staff cookies. Clinics also require active=true; articles require a reached publication timestamp; testimonials require consent and approved moderation. Fees are optional integer PKR, including zero. Bodies are plain text escaped on rendering.

CMS uses the current user JWT, never service-role credentials. JSON bounds: 512 KiB create/update, 8 KiB delete. Multipart bound: 5 MiB plus 16 KiB overhead. Safe error envelope optionally includes field names in error.fields, never submitted values. Codes: VALIDATION_ERROR 400, UNAUTHORIZED 401, FORBIDDEN 403, NOT_FOUND 404, CONFLICT 409, SETUP_REQUIRED/SERVICE_UNAVAILABLE 503. Responses are no-store; missing audit readiness blocks writes. Receptionists/inactive/unprovisioned users are denied. Storage/audit non-atomic failures are explained in CMS.md.

## Reserved later-phase contracts

All routes use `/api/v1`. Proposed envelope: `{ "data": ... }` on success; `{ "error": { "code": "VALIDATION_ERROR", "message": "Safe message" } }` on failure. Do not include raw database errors, submitted values or stack traces. Paginated staff lists will include a cursor. Validate with Zod at the adapter boundary and again enforce database invariants.

| Future route    | Input / output boundary                                                                 | Phase |
| --------------- | --------------------------------------------------------------------------------------- | ----- |
| POST /inquiries | Minimal name/email and administrative message, Turnstile token; no clinical information | 5     |

Exact Zod schemas, status codes and response objects must be committed with each endpoint. Planned safe codes include VALIDATION_ERROR (400), UNAUTHORIZED (401), FORBIDDEN (403), SLOT_UNAVAILABLE / IDEMPOTENCY_CONFLICT (409), RATE_LIMITED (429), SERVICE_UNAVAILABLE (503). Reference UUIDs do not authorize reads or cancellation. Neither appointment nor inquiry rows are anonymously readable.

Phase 4's implemented immutable receipt ledger and transactional validation supersede the original foundation-only unique-key design. Independent-connection hosted acceptance remains required; no production rollout is implied by these local API contracts.

## Local case-study review (not a production API)

GET /api/local-case-studies/:slug/:photo serves only manifest-allowlisted local JPEGs by 1-based photo index in an explicitly opted-in development preview on 127.0.0.1:4312. Other hosts, cross-site contexts, missing opt-in, invalid paths/indices and production return 404. Responses are private/no-store with same-origin resource policy. No public contact, clinical description or upload endpoint is introduced. See CASE_STUDIES.md.
