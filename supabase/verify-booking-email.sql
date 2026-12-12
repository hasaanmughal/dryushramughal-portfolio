-- Read-only metadata checks. No email addresses, codes, proofs or contacts returned.
begin read only;
do $$
begin
 if to_regclass('private.booking_email_verifications') is null then raise exception 'Missing email verification migration'; end if;
 if not (select relrowsecurity from pg_class where oid='private.booking_email_verifications'::regclass) then raise exception 'Verification RLS missing'; end if;
 if has_table_privilege('anon','private.booking_email_verifications','SELECT')
  or has_table_privilege('authenticated','private.booking_email_verifications','SELECT')
  or has_table_privilege('service_role','private.booking_email_verifications','SELECT') then raise exception 'Unexpected direct state access'; end if;
 if has_function_privilege('anon','public.request_booking_email(uuid,text,text,text)','EXECUTE')
  or has_function_privilege('authenticated','public.request_booking_email(uuid,text,text,text)','EXECUTE')
  or has_function_privilege('anon','public.verify_booking_email(uuid,text,text,text)','EXECUTE')
  or has_function_privilege('authenticated','public.verify_booking_email(uuid,text,text,text)','EXECUTE') then raise exception 'Unexpected verification RPC access'; end if;
 if not has_function_privilege('service_role','public.request_booking_email(uuid,text,text,text)','EXECUTE')
  or not has_function_privilege('service_role','public.verify_booking_email(uuid,text,text,text)','EXECUTE') then raise exception 'Missing trusted verification RPC access'; end if;
 if position('EMAIL_VERIFICATION_REQUIRED' in pg_get_functiondef('public.book_appointment(jsonb)'::regprocedure))=0 then raise exception 'Mandatory verification boundary missing'; end if;
end $$;
rollback;
select 'BOOKING_EMAIL_CHECKS_PASSED' as result,
 (select enabled from private.scheduling_settings where singleton) as database_booking_enabled;
