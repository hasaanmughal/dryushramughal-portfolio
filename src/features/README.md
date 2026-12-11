# Module boundaries

Folders appointments, availability, clinics, profile, content, inquiries and auth own their domain logic, validation and data access. Phase 2 implements auth only; later-phase workflows remain empty.

Route handlers under src/app/api/v1 are thin adapters to auth handlers/domain functions. Authentication forms call same-origin APIs and never instantiate a browser Supabase client. Auth domain validation and permission checks live in model.ts; gateway.ts handles the SDK, request-session.ts handles cookies, and server.ts authorizes Server Components. Privileged database access is confined to server-only modules; trusted invitation creation is a separate local operator command, never an HTTP endpoint.
