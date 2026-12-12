begin;

-- BYPASSRLS does not grant table privileges. Trusted local provisioning needs
-- only lookup and insert on staff profiles, not blanket application access.
grant usage on schema public to service_role;
grant select, insert on table public.staff_profiles to service_role;

commit;
