begin;

create function public.audit_content_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare row_id uuid; actor uuid;
begin
  actor := auth.uid();
  if actor is not null then
    if private.staff_role() is distinct from 'doctor' then
      raise exception 'Doctor role required' using errcode = '42501';
    end if;
    if tg_op = 'DELETE' then row_id := old.id; else row_id := new.id; end if;
    insert into public.audit_logs(actor_id, action, resource_type, resource_id)
      values(actor, case tg_op when 'INSERT' then 'create' when 'UPDATE' then 'update' else 'delete' end, tg_argv[0], row_id);
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_content_change() from public;

do $$
declare mapping text[];
begin
  foreach mapping slice 1 in array array[
    ['doctor_profile','profile'], ['qualifications','qualification'],
    ['experiences','experience'], ['clinics','clinic'], ['services','service'],
    ['articles','article'], ['publications','publication'], ['testimonials','testimonial']
  ] loop
    execute format('create trigger content_audit after insert or update or delete on public.%I for each row execute function public.audit_content_change(%L)', mapping[1], mapping[2]);
  end loop;
end;
$$;

create function public.cms_schema_version() returns integer
language sql stable set search_path = '' as $$ select 1; $$;
revoke all on function public.cms_schema_version() from public;
grant execute on function public.cms_schema_version() to anon, authenticated;

commit;
