begin;

create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete restrict,
  weekday smallint not null check (weekday between 0 and 6),
  local_start time not null,
  local_end time not null check (local_end > local_start),
  slot_minutes integer not null check (slot_minutes between 5 and 480),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, weekday, local_start)
);

-- One full-day closure or replacement interval per clinic/date. Overnight intervals
-- must be split across dates. Phase 4 owns transactional interpretation.
create table public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete restrict,
  local_date date not null,
  closed boolean not null default true,
  local_start time,
  local_end time,
  slot_minutes integer check (slot_minutes between 5 and 480),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, local_date),
  check ((closed and local_start is null and local_end is null and slot_minutes is null)
    or (not closed and local_start is not null and local_end is not null and slot_minutes is not null and local_end > local_start))
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  contact_name text not null check (length(contact_name) between 1 and 160),
  contact_phone text not null check (length(contact_phone) between 7 and 32),
  contact_email text check (length(contact_email) <= 254),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show')),
  reference uuid not null default gen_random_uuid() unique,
  idempotency_key uuid not null unique,
  request_hash text not null check (request_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Single doctor: deliberately no clinic key in exclusion. Adjacent slots allowed.
  exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
    where (status in ('requested', 'confirmed'))
);
create index appointments_clinic_date_idx on public.appointments(clinic_id, starts_at);
create index appointments_service_idx on public.appointments(service_id);
create index appointments_status_date_idx on public.appointments(status, starts_at);

create table public.appointment_events (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id) on delete restrict,
  actor_id uuid references public.staff_profiles(id) on delete set null,
  event_type text not null check (event_type in ('requested', 'status_changed', 'rescheduled', 'walk_in')),
  from_status text check (from_status in ('requested', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show')),
  to_status text not null check (to_status in ('requested', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show')),
  previous_start timestamptz,
  previous_end timestamptz,
  created_at timestamptz not null default now()
);
create index appointment_events_appointment_idx on public.appointment_events(appointment_id, created_at);
create index appointment_events_actor_idx on public.appointment_events(actor_id);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null check (length(contact_name) between 1 and 160),
  contact_email text not null check (length(contact_email) between 3 and 254),
  message text not null check (length(message) between 1 and 2000),
  status text not null default 'new' check (status in ('new', 'handled', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index inquiries_status_date_idx on public.inquiries(status, created_at);

-- Allowlisted metadata only: no free-form JSON, contacts, messages or clinical data.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.staff_profiles(id) on delete set null,
  action text not null check (action in ('create', 'update', 'delete', 'publish', 'status_change', 'reschedule')),
  resource_type text not null check (resource_type in ('profile', 'qualification', 'experience', 'service', 'clinic', 'availability', 'appointment', 'article', 'publication', 'testimonial', 'inquiry', 'media')),
  resource_id uuid not null,
  created_at timestamptz not null default now()
);
create index audit_logs_actor_idx on public.audit_logs(actor_id, created_at);
create index audit_logs_resource_idx on public.audit_logs(resource_type, resource_id);

do $$
declare table_name text;
begin
  foreach table_name in array array['staff_profiles', 'doctor_profile', 'qualifications', 'experiences', 'services', 'clinics', 'articles', 'publications', 'testimonials', 'availability_rules', 'availability_exceptions', 'appointments', 'inquiries'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name);
  end loop;
end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['availability_rules', 'availability_exceptions', 'appointments', 'appointment_events', 'inquiries', 'audit_logs'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from anon, authenticated', table_name);
  end loop;
end;
$$;

commit;
