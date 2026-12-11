# Module boundaries

Folders appointments, availability, clinics, profile, content, inquiries and auth own their domain logic, validation and data access. No feature workflows are implemented in Phase 1.

Route handlers under src/app/api/v1 will be thin adapters. UI imports domain functions rather than embedding business rules. Privileged database access is confined to server-only modules. No client authentication or session adapter is wired until Phase 2.
