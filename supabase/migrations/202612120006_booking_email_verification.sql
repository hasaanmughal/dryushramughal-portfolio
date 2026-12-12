begin;

-- Short-lived verification state, never exposed through the Data API.
create table private.booking_email_verifications (
 id uuid primary key,
 email_hash text not null check(email_hash ~ '^[0-9a-f]{64}$'),
 code_hash text not null check(code_hash ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '10 minutes',
 attempts integer not null default 0 check(attempts between 0 and 5),
 proof_hash text check(proof_hash ~ '^[0-9a-f]{64}$'),
 consumed_key uuid
);
create index booking_email_hash_date_idx on private.booking_email_verifications(email_hash,created_at);
create index booking_email_date_idx on private.booking_email_verifications(created_at);
alter table private.booking_email_verifications enable row level security;
revoke all on private.booking_email_verifications from public,anon,authenticated,service_role;

create function public.request_booking_email(p_id uuid,p_email_hash text,p_code_hash text,p_challenge_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(nullif(current_setting('request.jwt.claim.role',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role') is distinct from 'service_role' then
  raise exception using errcode='42501',message='Not permitted'; end if;
 if not (select enabled from private.scheduling_settings where singleton) then raise exception 'BOOKING_DISABLED'; end if;
 if p_id is null or p_email_hash is null or p_email_hash !~ '^[0-9a-f]{64}$' or p_code_hash is null or p_code_hash !~ '^[0-9a-f]{64}$' or p_challenge_hash is null or p_challenge_hash !~ '^[0-9a-f]{64}$' then
  raise exception using errcode='22023',message='Invalid verification'; end if;
 perform pg_advisory_xact_lock(7844104);
 -- Retain only HMAC metadata for rolling caps, and consumed receipts for 24h retries.
 delete from private.booking_email_verifications where id in
  (select id from private.booking_email_verifications where created_at<now()-interval '24 hours' order by created_at limit 500);
 if exists(select 1 from private.booking_email_verifications where email_hash=p_email_hash and created_at>now()-interval '60 seconds')
  or (select count(*) from private.booking_email_verifications where email_hash=p_email_hash and created_at>now()-interval '15 minutes')>=3
  or (select count(*) from private.booking_email_verifications where created_at>now()-interval '15 minutes')>=10
  or (select count(*) from private.booking_email_verifications where created_at>now()-interval '24 hours')>=200 then return false; end if;
 delete from private.booking_challenges where hash in (select hash from private.booking_challenges where created_at<now()-interval '10 minutes' limit 100);
 insert into private.booking_challenges(hash) values(p_challenge_hash) on conflict do nothing;
 if not found then return false; end if;
 -- A resend invalidates older challenges without deleting quota metadata.
 update private.booking_email_verifications set expires_at=now(),proof_hash=null
  where email_hash=p_email_hash and consumed_key is null;
 insert into private.booking_email_verifications(id,email_hash,code_hash) values(p_id,p_email_hash,p_code_hash);
 return true;
end $$;

create function public.verify_booking_email(p_id uuid,p_email_hash text,p_code_hash text,p_proof_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
declare item private.booking_email_verifications;
begin
 if coalesce(nullif(current_setting('request.jwt.claim.role',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role') is distinct from 'service_role' then
  raise exception using errcode='42501',message='Not permitted'; end if;
 if not (select enabled from private.scheduling_settings where singleton) then raise exception 'BOOKING_DISABLED'; end if;
 if p_proof_hash is null or p_proof_hash !~ '^[0-9a-f]{64}$' then return false; end if;
 perform pg_advisory_xact_lock(7844104);
 select * into item from private.booking_email_verifications where id=p_id for update;
 if not found or item.expires_at<=now() or item.attempts>=5 or item.proof_hash is not null or item.consumed_key is not null then return false; end if;
 -- Return false, rather than raising, so incorrect attempts remain committed.
 update private.booking_email_verifications set attempts=attempts+1 where id=p_id;
 if item.email_hash is distinct from p_email_hash or item.code_hash is distinct from p_code_hash then return false; end if;
 update private.booking_email_verifications set proof_hash=p_proof_hash where id=p_id;
 return true;
end $$;

create function public.invalidate_booking_email(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(nullif(current_setting('request.jwt.claim.role',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role') is distinct from 'service_role' then
  raise exception using errcode='42501',message='Not permitted'; end if;
 update private.booking_email_verifications set expires_at=now(),proof_hash=null where id=p_id and consumed_key is null;
end $$;

revoke all on function public.request_booking_email(uuid,text,text,text),public.verify_booking_email(uuid,text,text,text),public.invalidate_booking_email(uuid) from public,anon,authenticated;
grant execute on function public.request_booking_email(uuid,text,text,text),public.verify_booking_email(uuid,text,text,text),public.invalidate_booking_email(uuid) to service_role;

-- The trusted HTTP layer supplies HMAC email binding and a hash of the bearer proof.
-- Consumption shares the booking transaction: conflicts do not burn verification.
create or replace function public.book_appointment(p_input jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare item private.booking_email_verifications; result jsonb; k uuid;
begin
 perform pg_advisory_xact_lock(7844104);
 if not (select enabled from private.scheduling_settings where singleton) then raise exception 'BOOKING_DISABLED'; end if;
 perform private.expire_requests();
 if private.staff_role() is null then
  if coalesce(nullif(current_setting('request.jwt.claim.role',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role') is distinct from 'service_role' then
   raise exception using errcode='42501',message='Not permitted'; end if;
  k:=(p_input->>'idempotency_key')::uuid;
  select * into item from private.booking_email_verifications where id=(p_input->>'email_verification_id')::uuid for update;
  if not found or nullif(btrim(p_input->>'contact_email'),'') is null
   or item.email_hash is distinct from p_input->>'verification_email_hash'
   or item.proof_hash is null or item.proof_hash is distinct from p_input->>'email_proof_hash'
   or (item.consumed_key is not null and item.consumed_key is distinct from k)
   or (item.consumed_key is null and item.expires_at<=now()) then
   raise exception using errcode='P0001',message='EMAIL_VERIFICATION_REQUIRED'; end if;
  result:=private.book_appointment(p_input);
  update private.booking_email_verifications set consumed_key=k where id=item.id;
  return result;
 end if;
 return private.book_appointment(p_input);
end $$;

notify pgrst,'reload schema';
commit;
