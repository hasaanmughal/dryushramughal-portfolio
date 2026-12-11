-- Synthetic, unpublished local fixtures only. Never seed hosted production.
begin;
insert into public.doctor_profile (id, display_name, biography) values
  ('00000000-0000-4000-8000-000000000001', 'Synthetic test profile', 'Local development fixture; not a real professional.');
insert into public.clinics (id, name, address, active) values
  ('00000000-0000-4000-8000-000000000010', 'Synthetic clinic A', 'Synthetic address A', true),
  ('00000000-0000-4000-8000-000000000011', 'Synthetic clinic B', 'Synthetic address B', true);
insert into public.services (id, name, duration_minutes) values
  ('00000000-0000-4000-8000-000000000020', 'Synthetic scheduling service', 30);
insert into public.availability_rules (clinic_id, weekday, local_start, local_end, slot_minutes) values
  ('00000000-0000-4000-8000-000000000010', 1, '09:00', '12:00', 30);
commit;
