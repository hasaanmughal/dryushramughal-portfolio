-- Read-only post-migration checks. Run as the trusted SQL Editor owner.
-- No contact rows, credentials, tokens or user identities are returned.
begin read only;

do $$
declare
  table_name text;
  relation_id oid;
  enabled boolean;
  privilege_name text;
begin
  foreach table_name in array array[
    'staff_profiles', 'doctor_profile', 'qualifications', 'experiences',
    'services', 'clinics', 'availability_rules', 'availability_exceptions',
    'appointments', 'appointment_events', 'articles', 'publications',
    'testimonials', 'inquiries', 'audit_logs'
  ] loop
    relation_id := to_regclass(format('public.%I', table_name));
    if relation_id is null then
      raise exception 'Missing application table: %', table_name;
    end if;
    select relrowsecurity into enabled from pg_class where oid = relation_id;
    if enabled is distinct from true then
      raise exception 'RLS is not enabled: %', table_name;
    end if;
    if not exists (select 1 from pg_policy where polrelid = relation_id) then
      raise exception 'Access policies are missing: %', table_name;
    end if;
    foreach privilege_name in array array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'] loop
      if has_table_privilege('anon', relation_id, privilege_name) then
        raise exception 'Unexpected anonymous % privilege: %', privilege_name, table_name;
      end if;
    end loop;
  end loop;

  foreach table_name in array array[
    'staff_profiles', 'availability_rules', 'availability_exceptions',
    'appointments', 'appointment_events', 'inquiries', 'audit_logs'
  ] loop
    if has_table_privilege('anon', format('public.%I', table_name), 'SELECT') then
      raise exception 'Anonymous private-table access: %', table_name;
    end if;
    foreach privilege_name in array array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'] loop
      if has_table_privilege('authenticated', format('public.%I', table_name), privilege_name)
        and not (table_name in ('availability_rules','availability_exceptions') and privilege_name in ('INSERT','UPDATE','DELETE')) then
        raise exception 'Unexpected direct staff % privilege: %', privilege_name, table_name;
      end if;
    end loop;
  end loop;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.appointments'::regclass and contype = 'x'
  ) then
    raise exception 'Appointment overlap exclusion constraint is missing';
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.appointments'::regclass and contype = 'u'
      and pg_get_constraintdef(oid) = 'UNIQUE (idempotency_key)'
  ) then
    raise exception 'Appointment idempotency unique constraint is missing';
  end if;
  if has_function_privilege('anon', 'private.staff_role()', 'EXECUTE') then
    raise exception 'Anonymous staff-role lookup is unexpectedly executable';
  end if;
  if not has_table_privilege('service_role', 'public.staff_profiles', 'SELECT')
    or not has_table_privilege('service_role', 'public.staff_profiles', 'INSERT') then
    raise exception 'Trusted staff provisioning SELECT/INSERT grants are missing';
  end if;
end;
$$;

rollback;
-- Keep the final SELECT last so the SQL Editor displays the safe result table.
select 'SCHEMA_CHECKS_PASSED' as result, 15 as expected_application_tables;
