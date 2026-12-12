-- Approved synthetic acceptance only. Not a migration or general-purpose seed.
-- Creates one labelled clinic/service and tomorrow's 09:00–12:00 Karachi slots.
-- Existing rows with the reserved UUIDs are never overwritten.
begin;
do $$
declare test_date date:=(now() at time zone 'Asia/Karachi')::date+1;
begin
 if exists(select 1 from public.clinics where id='00000000-0000-4000-8000-000000000901'
   and (name<>'Synthetic test clinic — not a real location' or address<>'Synthetic scheduling fixture only' or timezone<>'Asia/Karachi' or not active or not published))
  or exists(select 1 from public.services where id='00000000-0000-4000-8000-000000000902'
   and (name<>'Synthetic test appointment' or description<>'Test fixture only; not a clinical service.' or duration_minutes<>30 or not published))
  or exists(select 1 from public.availability_exceptions where id='00000000-0000-4000-8000-000000000903'
   and (clinic_id<>'00000000-0000-4000-8000-000000000901' or local_date<>test_date or closed or local_start is distinct from time '09:00' or local_end is distinct from time '12:00' or slot_minutes is distinct from 30)) then
  raise exception 'Reserved test fixture differs; no existing data changed';
 end if;
 insert into public.clinics(id,name,address,timezone,active,published)
 values('00000000-0000-4000-8000-000000000901','Synthetic test clinic — not a real location','Synthetic scheduling fixture only','Asia/Karachi',true,true)
 on conflict(id) do nothing;
 insert into public.services(id,name,description,duration_minutes,fee_pkr,published)
 values('00000000-0000-4000-8000-000000000902','Synthetic test appointment','Test fixture only; not a clinical service.',30,null,true)
 on conflict(id) do nothing;
 insert into public.availability_exceptions(id,clinic_id,local_date,closed,local_start,local_end,slot_minutes)
 values('00000000-0000-4000-8000-000000000903','00000000-0000-4000-8000-000000000901',test_date,false,'09:00','12:00',30)
 on conflict(id) do nothing;
end $$;
commit;
select 'SYNTHETIC_BOOKING_OPTIONS_READY' as result,
 (now() at time zone 'Asia/Karachi')::date+1 as test_date,
 'Asia/Karachi' as timezone;
