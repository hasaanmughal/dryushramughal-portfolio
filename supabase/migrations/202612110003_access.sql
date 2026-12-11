begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Dedicated non-exposed schema prevents recursive staff RLS and API invocation.
create function private.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.staff_profiles where id = (select auth.uid()) and active;
$$;
revoke all on function private.staff_role() from public;
grant execute on function private.staff_role() to authenticated;

-- Supabase projects may grant broad default privileges. Reset them explicitly.
revoke all on all tables in schema public from anon, authenticated;
revoke all on function public.set_updated_at() from public;
revoke all on function public.validate_clinic_timezone() from public;

do $$
declare table_name text;
begin
  foreach table_name in array array['doctor_profile', 'qualifications', 'experiences', 'services', 'clinics', 'articles', 'publications', 'testimonials'] loop
    execute format('grant select on public.%I to anon, authenticated', table_name);
    execute format('grant insert, update, delete on public.%I to authenticated', table_name);
    execute format('create policy doctor_manage on public.%I for all to authenticated using ((select private.staff_role()) = ''doctor'') with check ((select private.staff_role()) = ''doctor'')', table_name);
  end loop;
end;
$$;

create policy published on public.doctor_profile for select to anon, authenticated using (published);
create policy published on public.services for select to anon, authenticated using (published);
create policy published on public.clinics for select to anon, authenticated using (published and active);
create policy published on public.articles for select to anon, authenticated using (published and published_at <= now());
create policy published on public.publications for select to anon, authenticated using (published);
create policy published on public.testimonials for select to anon, authenticated using (published and consent_granted and moderation_status = 'approved');
create policy published on public.qualifications for select to anon, authenticated using (published and exists (select 1 from public.doctor_profile p where p.id = profile_id and p.published));
create policy published on public.experiences for select to anon, authenticated using (published and exists (select 1 from public.doctor_profile p where p.id = profile_id and p.published));

grant select on public.staff_profiles to authenticated;
create policy own_profile on public.staff_profiles for select to authenticated using (id = (select auth.uid()));
-- No role mutation policy. Staff provisioning must use a trusted operator.

grant select on public.availability_rules, public.availability_exceptions, public.appointments, public.appointment_events, public.inquiries to authenticated;
create policy staff_read on public.availability_rules for select to authenticated using ((select private.staff_role()) in ('doctor', 'receptionist'));
create policy staff_read on public.availability_exceptions for select to authenticated using ((select private.staff_role()) in ('doctor', 'receptionist'));
create policy staff_read on public.appointments for select to authenticated using ((select private.staff_role()) in ('doctor', 'receptionist'));
create policy staff_read on public.appointment_events for select to authenticated using ((select private.staff_role()) in ('doctor', 'receptionist'));
create policy staff_read on public.inquiries for select to authenticated using ((select private.staff_role()) in ('doctor', 'receptionist'));
grant select on public.audit_logs to authenticated;
create policy doctor_read on public.audit_logs for select to authenticated using ((select private.staff_role()) = 'doctor');

-- No direct booking, scheduling, inquiry or event writes. Narrow transactional
-- functions and validated Route Handlers arrive in Phases 4–5.
commit;
