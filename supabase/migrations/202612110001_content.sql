begin;

create table public.staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('doctor', 'receptionist')),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.doctor_profile (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  display_name text not null check (length(display_name) between 1 and 160),
  biography text not null default '' check (length(biography) <= 20000),
  credentials text not null default '' check (length(credentials) <= 2000),
  public_email text,
  public_phone text,
  image_path text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.qualifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.doctor_profile(id) on delete cascade,
  degree text not null check (length(degree) between 1 and 300),
  institution text not null check (length(institution) between 1 and 300),
  awarded_on date,
  sort_order integer not null default 0 check (sort_order >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index qualifications_profile_idx on public.qualifications(profile_id);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.doctor_profile(id) on delete cascade,
  position text not null check (length(position) between 1 and 300),
  affiliation text not null check (length(affiliation) between 1 and 300),
  started_on date not null,
  ended_on date check (ended_on >= started_on),
  sort_order integer not null default 0 check (sort_order >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index experiences_profile_idx on public.experiences(profile_id);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 200),
  description text not null default '' check (length(description) <= 5000),
  duration_minutes integer not null check (duration_minutes between 5 and 480),
  fee_pkr integer check (fee_pkr >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 200),
  address text not null check (length(address) between 1 and 1000),
  timezone text not null default 'Asia/Karachi',
  public_phone text,
  map_url text check (map_url is null or map_url ~ '^https://'),
  active boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 160),
  title text not null check (length(title) between 1 and 300),
  body text not null default '' check (length(body) <= 100000),
  seo_title text check (length(seo_title) <= 160),
  seo_description text check (length(seo_description) <= 500),
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or published_at is not null)
);
create index articles_published_idx on public.articles(slug) where published;

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 500),
  citation text not null check (length(citation) between 1 and 2000),
  external_url text check (external_url is null or external_url ~ '^https://'),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Only public display material belongs here; do not store private consent evidence.
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (length(display_name) between 1 and 160),
  body text not null check (length(body) between 1 and 2000),
  consent_granted boolean not null default false,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or (consent_granted and moderation_status = 'approved'))
);

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create function public.validate_clinic_timezone() returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'Invalid clinic timezone' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger clinic_timezone before insert or update on public.clinics
  for each row execute function public.validate_clinic_timezone();

-- New tables are private immediately, even if later migrations are delayed.
do $$
declare table_name text;
begin
  foreach table_name in array array['staff_profiles', 'doctor_profile', 'qualifications', 'experiences', 'services', 'clinics', 'articles', 'publications', 'testimonials'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from anon, authenticated', table_name);
  end loop;
end;
$$;

commit;
