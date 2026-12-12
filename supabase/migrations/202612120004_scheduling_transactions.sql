begin;

-- Preserve readable historical local times even if a clinic is later unpublished.
alter table public.appointments add column clinic_timezone text not null default 'Asia/Karachi';
update public.appointments a set clinic_timezone=c.timezone from public.clinics c where c.id=a.clinic_id;

create table private.scheduling_settings (singleton boolean primary key default true check(singleton),enabled boolean not null default false);
insert into private.scheduling_settings(singleton,enabled) values(true,false);
create table private.booking_challenges (hash text primary key check(hash ~ '^[0-9a-f]{64}$'), created_at timestamptz not null default now());
revoke all on private.scheduling_settings,private.booking_challenges from public,anon,authenticated,service_role;
alter table private.scheduling_settings enable row level security;
alter table private.booking_challenges enable row level security;

-- A single low-traffic doctor needs one transaction lock, not a distributed lock service.
create table private.booking_receipts (
  key uuid primary key, request_hash text not null, receipt jsonb not null,
  created_at timestamptz not null default now()
);
create table private.booking_limits (
  key text primary key check (key ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null, attempts integer not null
);
revoke all on private.booking_receipts, private.booking_limits from public, anon, authenticated, service_role;
alter table private.booking_receipts enable row level security;
alter table private.booking_limits enable row level security;

create function private.scheduling_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform pg_advisory_xact_lock(7844104);
  if tg_op <> 'DELETE' and tg_table_name = 'availability_rules' then
    if new.active then
    if exists(select 1 from public.availability_rules r where r.clinic_id=new.clinic_id
      and r.weekday=new.weekday and r.active and r.id<>new.id
      and r.local_start<new.local_end and r.local_end>new.local_start) then
      raise exception using errcode='23514', message='Overlapping working intervals';
    end if;
    end if;
  end if;
  if tg_op='DELETE' then v_id:=old.id; else v_id:=new.id; end if;
  if auth.uid() is not null then
    insert into public.audit_logs(actor_id,action,resource_type,resource_id)
    values(auth.uid(),case tg_op when 'INSERT' then 'create' when 'DELETE' then 'delete' else 'update' end,'availability',v_id);
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
revoke all on function private.scheduling_guard() from public;
create trigger guard_rules before insert or update or delete on public.availability_rules for each row execute function private.scheduling_guard();
create trigger guard_exceptions before insert or update or delete on public.availability_exceptions for each row execute function private.scheduling_guard();
grant insert,update,delete on public.availability_rules,public.availability_exceptions to authenticated;
create policy doctor_manage on public.availability_rules for all to authenticated using ((select private.staff_role())='doctor') with check ((select private.staff_role())='doctor');
create policy doctor_manage on public.availability_exceptions for all to authenticated using ((select private.staff_role())='doctor') with check ((select private.staff_role())='doctor');

-- DST-invalid wall times are discarded; ambiguous wall times use PostgreSQL's standard-time occurrence.
create function private.slots(p_clinic uuid,p_service uuid,p_date date,p_exclude uuid,p_staff boolean)
returns table(starts_at timestamptz,ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with context as (
    select c.timezone,s.duration_minutes from public.clinics c cross join public.services s
    where c.id=p_clinic and s.id=p_service and c.active and c.published and s.published
      and p_date between (now() at time zone c.timezone)::date and (now() at time zone c.timezone)::date+90
  ), intervals as (
    select r.local_start,r.local_end,r.slot_minutes from public.availability_rules r
    where r.clinic_id=p_clinic and r.active and r.weekday=extract(dow from p_date)
      and not exists(select 1 from public.availability_exceptions e where e.clinic_id=p_clinic and e.local_date=p_date)
    union all select e.local_start,e.local_end,e.slot_minutes from public.availability_exceptions e
    where e.clinic_id=p_clinic and e.local_date=p_date and not e.closed
  ), candidates as (
    select t as local_time, c.timezone,c.duration_minutes,
      t at time zone c.timezone as start_time
    from context c cross join intervals i cross join lateral
      generate_series(p_date+i.local_start,p_date+i.local_end-make_interval(mins=>c.duration_minutes),make_interval(mins=>i.slot_minutes)) t
  )
  select distinct x.start_time,x.start_time+make_interval(mins=>x.duration_minutes) from candidates x
  where x.start_time >= now()+case when p_staff then interval '0 minutes' else interval '15 minutes' end
    and (x.start_time at time zone x.timezone)=x.local_time
    and ((x.start_time+make_interval(mins=>x.duration_minutes)) at time zone x.timezone)=x.local_time+make_interval(mins=>x.duration_minutes)
    and not exists(select 1 from public.appointments a where a.status in ('requested','confirmed')
      and (p_exclude is null or a.id<>p_exclude)
      and tstzrange(a.starts_at,a.ends_at,'[)') && tstzrange(x.start_time,x.start_time+make_interval(mins=>x.duration_minutes),'[)'))
  order by 1
$$;
revoke all on function private.slots(uuid,uuid,date,uuid,boolean) from public;

create function public.available_slots(p_clinic uuid,p_service uuid,p_date date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('timezone',coalesce((select timezone from public.clinics where id=p_clinic and published and active),'Asia/Karachi'),
    'slots',coalesce((select jsonb_agg(jsonb_build_object('starts_at',s.starts_at,'ends_at',s.ends_at)) from private.slots(p_clinic,p_service,p_date,null,coalesce(private.staff_role() in ('doctor','receptionist'),false)) s),'[]'::jsonb))
$$;
revoke all on function public.available_slots(uuid,uuid,date) from public;
grant execute on function public.available_slots(uuid,uuid,date) to anon,authenticated;

create function public.consume_booking_limit(p_key text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='Invalid limit key'; end if;
  delete from private.booking_limits where key in (select key from private.booking_limits where window_start<now()-interval '1 day' limit 100);
  insert into private.booking_limits(key,window_start,attempts) values(p_key,now(),1)
  on conflict(key) do update set attempts=case when private.booking_limits.window_start<now()-interval '15 minutes' then 1 else private.booking_limits.attempts+1 end,
    window_start=case when private.booking_limits.window_start<now()-interval '15 minutes' then now() else private.booking_limits.window_start end
  returning attempts into n;
  return n<=5;
end $$;
revoke all on function public.consume_booking_limit(text) from public;
grant execute on function public.consume_booking_limit(text) to service_role;

create function public.book_appointment(p_input jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid; s uuid; t timestamptz; finish timestamptz; k uuid; h text; previous private.booking_receipts;
  a public.appointments; staff text:=private.staff_role(); walk boolean:=coalesce((p_input->>'walk_in')::boolean,false);
  guest boolean:=staff is null; nm text:=btrim(p_input->>'contact_name'); ph text:=btrim(p_input->>'contact_phone');
  em text:=nullif(lower(btrim(p_input->>'contact_email')),''); receipt jsonb; role_claim text;
begin
  if not (select enabled from private.scheduling_settings where singleton) then raise exception using errcode='P0001',message='BOOKING_DISABLED'; end if;
  role_claim:=coalesce(nullif(current_setting('request.jwt.claim.role',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role');
  if (guest and (role_claim is distinct from 'service_role' or walk)) or (not guest and staff not in ('doctor','receptionist')) then
    raise exception using errcode='42501',message='Not permitted';
  end if;
  if nm is null or length(nm) not between 1 and 160 or ph is null or ph !~ '^[+0-9 ()-]{7,32}$'
    or (em is not null and (length(em)>254 or em !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')) then
    raise exception using errcode='22023',message='Invalid contact fields';
  end if;
  c:=(p_input->>'clinic_id')::uuid; s:=(p_input->>'service_id')::uuid; t:=(p_input->>'starts_at')::timestamptz; k:=(p_input->>'idempotency_key')::uuid;
  if c is null or s is null or t is null or k is null then raise exception using errcode='22023',message='Missing booking fields'; end if;
  h:=encode(sha256(convert_to(jsonb_build_array(c,s,t,nm,ph,em,walk,auth.uid())::text,'UTF8')),'hex');
  perform pg_advisory_xact_lock(7844104);
  select * into previous from private.booking_receipts where key=k;
  if found then
    if previous.request_hash<>h then raise exception using errcode='P0001',message='IDEMPOTENCY_CONFLICT'; end if;
    return previous.receipt;
  end if;
  select ends_at into finish from private.slots(c,s,(t at time zone (select timezone from public.clinics where id=c))::date,null,not guest) where starts_at=t;
  if finish is null then raise exception using errcode='P0001',message='SLOT_UNAVAILABLE'; end if;
  if guest then
    if coalesce(p_input->>'challenge_hash','') !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='Missing verification'; end if;
    delete from private.booking_challenges where hash in (select hash from private.booking_challenges where created_at<now()-interval '10 minutes' limit 100);
    insert into private.booking_challenges(hash) values(p_input->>'challenge_hash') on conflict do nothing;
    if not found then raise exception using errcode='P0001',message='VERIFICATION_FAILED'; end if;
  end if;
  insert into public.appointments(clinic_id,service_id,starts_at,ends_at,contact_name,contact_phone,contact_email,idempotency_key,request_hash,status,clinic_timezone)
    values(c,s,t,finish,nm,ph,em,k,h,case when walk then 'confirmed' else 'requested' end,(select timezone from public.clinics where id=c)) returning * into a;
  insert into public.appointment_events(appointment_id,actor_id,event_type,to_status) values(a.id,auth.uid(),case when walk then 'walk_in' else 'requested' end,a.status);
  if not guest then insert into public.audit_logs(actor_id,action,resource_type,resource_id) values(auth.uid(),'create','appointment',a.id); end if;
  receipt:=jsonb_build_object('reference',a.reference,'status',a.status,'starts_at',a.starts_at,'ends_at',a.ends_at);
  insert into private.booking_receipts(key,request_hash,receipt) values(k,h,receipt);
  return receipt;
end $$;
revoke all on function public.book_appointment(jsonb) from public;
grant execute on function public.book_appointment(jsonb) to service_role,authenticated;

create function public.change_appointment(p_id uuid,p_status text,p_revision timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.appointments; old_status text;
begin
  if not (select enabled from private.scheduling_settings where singleton) then raise exception using errcode='P0001',message='BOOKING_DISABLED'; end if;
  if coalesce(private.staff_role(),'') not in ('doctor','receptionist') then raise exception using errcode='42501',message='Not permitted'; end if;
  perform pg_advisory_xact_lock(7844104);
  select * into a from public.appointments where id=p_id for update;
  if not found then raise exception using errcode='P0001',message='NOT_FOUND'; end if;
  if a.updated_at is distinct from p_revision then raise exception using errcode='P0001',message='STALE_REVISION'; end if;
  if not ((a.status='requested' and p_status in ('confirmed','rejected','cancelled')) or (a.status='confirmed' and p_status in ('completed','no_show','cancelled'))) then
    raise exception using errcode='22023',message='Invalid transition';
  end if;
  if (p_status='completed' and a.ends_at>now()) or (p_status='no_show' and a.starts_at>now()) then raise exception using errcode='22023',message='Appointment has not finished or started'; end if;
  old_status:=a.status;
  update public.appointments set status=p_status where id=p_id returning * into a;
  insert into public.appointment_events(appointment_id,actor_id,event_type,from_status,to_status) values(a.id,auth.uid(),'status_changed',old_status,a.status);
  insert into public.audit_logs(actor_id,action,resource_type,resource_id) values(auth.uid(),'status_change','appointment',a.id);
  return jsonb_build_object('id',a.id,'status',a.status,'updated_at',a.updated_at);
end $$;
revoke all on function public.change_appointment(uuid,text,timestamptz) from public;
grant execute on function public.change_appointment(uuid,text,timestamptz) to authenticated;

create function public.reschedule_appointment(p_id uuid,p_clinic uuid,p_service uuid,p_start timestamptz,p_revision timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.appointments; finish timestamptz; old_start timestamptz; old_end timestamptz;
begin
  if not (select enabled from private.scheduling_settings where singleton) then raise exception using errcode='P0001',message='BOOKING_DISABLED'; end if;
  if coalesce(private.staff_role(),'') not in ('doctor','receptionist') then raise exception using errcode='42501',message='Not permitted'; end if;
  perform pg_advisory_xact_lock(7844104);
  select * into a from public.appointments where id=p_id for update;
  if not found then raise exception using errcode='P0001',message='NOT_FOUND'; end if;
  if a.updated_at is distinct from p_revision then raise exception using errcode='P0001',message='STALE_REVISION'; end if;
  if a.status not in ('requested','confirmed') then raise exception using errcode='22023',message='Invalid transition'; end if;
  select ends_at into finish from private.slots(p_clinic,p_service,(p_start at time zone (select timezone from public.clinics where id=p_clinic))::date,a.id,true) where starts_at=p_start;
  if finish is null then raise exception using errcode='P0001',message='SLOT_UNAVAILABLE'; end if;
  old_start:=a.starts_at; old_end:=a.ends_at;
  update public.appointments set clinic_id=p_clinic,service_id=p_service,starts_at=p_start,ends_at=finish,clinic_timezone=(select timezone from public.clinics where id=p_clinic) where id=p_id returning * into a;
  insert into public.appointment_events(appointment_id,actor_id,event_type,from_status,to_status,previous_start,previous_end) values(a.id,auth.uid(),'rescheduled',a.status,a.status,old_start,old_end);
  insert into public.audit_logs(actor_id,action,resource_type,resource_id) values(auth.uid(),'reschedule','appointment',a.id);
  return jsonb_build_object('id',a.id,'status',a.status,'starts_at',a.starts_at,'ends_at',a.ends_at,'updated_at',a.updated_at);
end $$;
revoke all on function public.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz) from public;
grant execute on function public.reschedule_appointment(uuid,uuid,uuid,timestamptz,timestamptz) to authenticated;

create function public.appointment_day(p_date date,p_timezone text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('start',p_date::timestamp at time zone p_timezone,'end',(p_date+1)::timestamp at time zone p_timezone)
$$;
revoke all on function public.appointment_day(date,text) from public;
grant execute on function public.appointment_day(date,text) to authenticated;
commit;
