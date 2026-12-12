-- Owner-only read-only metadata checks; no appointment/contact records are returned.
begin read only;
do $$
begin
 if to_regclass('private.scheduling_settings') is null or to_regclass('private.booking_receipts') is null then raise exception 'Scheduling schema missing'; end if;
 if to_regprocedure('public.expire_appointment_requests()') is null then raise exception '24h expiry migration missing'; end if;
 if not has_function_privilege('anon','public.available_slots(uuid,uuid,date)','execute') then raise exception 'Availability grant missing'; end if;
 if has_function_privilege('anon','public.book_appointment(jsonb)','execute') then raise exception 'Anonymous booking RPC bypass'; end if;
 if has_function_privilege('anon','public.consume_booking_limit(text)','execute') then raise exception 'Anonymous limiter bypass'; end if;
 if has_table_privilege('authenticated','public.appointments','insert') then raise exception 'Direct booking write privilege'; end if;
 if not exists(select 1 from pg_constraint where conrelid='public.appointments'::regclass and contype='x') then raise exception 'Overlap guarantee missing'; end if;
end $$;
rollback;
-- Keep the safe result SELECT last for the SQL Editor result table.
select 'SCHEDULING_CHECKS_PASSED' as result, enabled as database_booking_enabled from private.scheduling_settings where singleton;
