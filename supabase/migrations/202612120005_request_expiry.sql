begin;

-- Owner-selected policy: unconfirmed requests reserve capacity for at most 24h.
-- Expiry is processed on access, without a paid scheduler or artificial traffic.
alter table public.appointment_events drop constraint appointment_events_event_type_check;
alter table public.appointment_events add constraint appointment_events_event_type_check
 check(event_type in ('requested','status_changed','rescheduled','walk_in','expired'));
create index appointments_pending_expiry_idx on public.appointments(created_at,id) where status='requested';

create function private.expire_requests() returns integer
language plpgsql security definer set search_path='' as $$
declare item record; count_expired integer:=0;
begin
 perform pg_advisory_xact_lock(7844104);
 for item in
   update public.appointments set status='cancelled'
   where id in (select id from public.appointments where status='requested' and created_at<=now()-interval '24 hours' order by created_at,id limit 500)
     and status='requested'
   returning id
 loop
   insert into public.appointment_events(appointment_id,actor_id,event_type,from_status,to_status)
    values(item.id,null,'expired','requested','cancelled');
   insert into public.audit_logs(actor_id,action,resource_type,resource_id)
    values(null,'status_change','appointment',item.id);
   count_expired:=count_expired+1;
 end loop;
 return count_expired;
end $$;
revoke all on function private.expire_requests() from public,anon,authenticated,service_role;

-- Preserve the already published transaction implementations; wrap them atomically.
alter function public.book_appointment(jsonb) set schema private;
alter function public.change_appointment(uuid,text,timestamptz) set schema private;
alter function public.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz) set schema private;
alter function public.available_slots(uuid,uuid,date) set schema private;
revoke all on function private.book_appointment(jsonb),private.change_appointment(uuid,text,timestamptz),
 private.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz),private.available_slots(uuid,uuid,date)
 from public,anon,authenticated,service_role;

create function public.available_slots(p_clinic uuid,p_service uuid,p_date date) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform private.expire_requests();
 return private.available_slots(p_clinic,p_service,p_date);
end $$;
revoke all on function public.available_slots(uuid,uuid,date) from public;
grant execute on function public.available_slots(uuid,uuid,date) to anon,authenticated;

create function public.book_appointment(p_input jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform private.expire_requests();
 return private.book_appointment(p_input);
end $$;
revoke all on function public.book_appointment(jsonb) from public;
grant execute on function public.book_appointment(jsonb) to authenticated,service_role;

create function public.change_appointment(p_id uuid,p_status text,p_revision timestamptz) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform private.expire_requests();
 return private.change_appointment(p_id,p_status,p_revision);
end $$;
revoke all on function public.change_appointment(uuid,text,timestamptz) from public;
grant execute on function public.change_appointment(uuid,text,timestamptz) to authenticated;

create function public.reschedule_appointment(p_id uuid,p_clinic uuid,p_service uuid,p_start timestamptz,p_revision timestamptz) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform private.expire_requests();
 return private.reschedule_appointment(p_id,p_clinic,p_service,p_start,p_revision);
end $$;
revoke all on function public.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz) from public;
grant execute on function public.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz) to authenticated;

create function public.expire_appointment_requests() returns integer
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(private.staff_role(),'') not in ('doctor','receptionist') then raise exception using errcode='42501',message='Not permitted'; end if;
 return private.expire_requests();
end $$;
revoke all on function public.expire_appointment_requests() from public;
grant execute on function public.expire_appointment_requests() to authenticated;
notify pgrst,'reload schema';
commit;
