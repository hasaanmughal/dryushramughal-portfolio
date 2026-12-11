# API contracts — Phase 1 boundary

No HTTP API endpoints are implemented. All paths below are reserved contracts, not callable functionality. No patient contact data may be accepted yet.

All routes use `/api/v1`. Proposed envelope: `{ "data": ... }` on success; `{ "error": { "code": "VALIDATION_ERROR", "message": "Safe message" } }` on failure. Do not include raw database errors, submitted values or stack traces. Paginated staff lists will include a cursor. Validate with Zod at the adapter boundary and again enforce database invariants.

| Future route                            | Input / output boundary                                                                                                                                          | Phase |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| GET /clinics                            | Published active clinics: id, name, address, timezone, public contact/map                                                                                        | 3     |
| GET /services                           | Published services: id, name, description, durationMinutes, feePkr                                                                                               | 3     |
| GET /availability                       | clinicId UUID, serviceId UUID, date YYYY-MM-DD in clinic timezone; returns UTC start/end slots, never contacts                                                   | 4     |
| POST /appointments                      | Clinic/service UUID, UTC start, minimal name/phone and optional email, Turnstile token; Idempotency-Key UUID header. Returns reference and requested status only | 4     |
| GET /admin/appointments                 | Authorized session; date/status/clinic filters and bounded pagination                                                                                            | 4     |
| PATCH /admin/appointments/:id           | Authorized session, UUID, allowed target status, origin/CSRF checks                                                                                              | 4     |
| POST /admin/appointments/:id/reschedule | Authorized session, UUID and UTC start; atomic conflict/availability validation and event                                                                        | 4     |
| POST /inquiries                         | Minimal name/email and administrative message, Turnstile token; no clinical information                                                                          | 5     |
| Staff content/scheduling CRUD           | Authorized role, validated fields, origin/CSRF and publication controls                                                                                          | 3–4   |

Exact Zod schemas, status codes and response objects must be committed with each endpoint. Planned safe codes include VALIDATION_ERROR (400), UNAUTHORIZED (401), FORBIDDEN (403), SLOT_UNAVAILABLE / IDEMPOTENCY_CONFLICT (409), RATE_LIMITED (429), SERVICE_UNAVAILABLE (503). Reference UUIDs do not authorize reads or cancellation. Neither appointment nor inquiry rows are anonymously readable.

Database idempotency currently guarantees unique keys only. Phase 4 must compare request hashes, return the original result on an identical retry, reject changed payloads, and validate duration/availability inside the same transaction. No booking RPC exists yet.
