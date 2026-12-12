# API contracts

Staff authentication and Phase 3 public content/CMS are implemented. Booking, availability and inquiries remain reserved contracts. No patient contact data may be accepted yet.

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

| Future route                            | Input / output boundary                                                                                                                                          | Phase |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| GET /availability                       | clinicId UUID, serviceId UUID, date YYYY-MM-DD in clinic timezone; returns UTC start/end slots, never contacts                                                   | 4     |
| POST /appointments                      | Clinic/service UUID, UTC start, minimal name/phone and optional email, Turnstile token; Idempotency-Key UUID header. Returns reference and requested status only | 4     |
| GET /admin/appointments                 | Authorized session; date/status/clinic filters and bounded pagination                                                                                            | 4     |
| PATCH /admin/appointments/:id           | Authorized session, UUID, allowed target status, origin/CSRF checks                                                                                              | 4     |
| POST /admin/appointments/:id/reschedule | Authorized session, UUID and UTC start; atomic conflict/availability validation and event                                                                        | 4     |
| POST /inquiries                         | Minimal name/email and administrative message, Turnstile token; no clinical information                                                                          | 5     |
| Staff scheduling CRUD                   | Authorized role, validated fields, origin/CSRF                                                                                                                   | 4     |

Exact Zod schemas, status codes and response objects must be committed with each endpoint. Planned safe codes include VALIDATION_ERROR (400), UNAUTHORIZED (401), FORBIDDEN (403), SLOT_UNAVAILABLE / IDEMPOTENCY_CONFLICT (409), RATE_LIMITED (429), SERVICE_UNAVAILABLE (503). Reference UUIDs do not authorize reads or cancellation. Neither appointment nor inquiry rows are anonymously readable.

Database idempotency currently guarantees unique keys only. Phase 4 must compare request hashes, return the original result on an identical retry, reject changed payloads, and validate duration/availability inside the same transaction. No booking RPC exists yet.
