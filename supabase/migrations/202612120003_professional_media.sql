begin;

-- Public professional images only. Existing buckets are not silently repurposed.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('professional-assets', 'professional-assets', true, 5242880, array['image/jpeg','image/png','image/webp']);

create policy professional_assets_doctor_read on storage.objects for select to authenticated
using (bucket_id = 'professional-assets' and (select private.staff_role()) = 'doctor');
create policy professional_assets_doctor_upload on storage.objects for insert to authenticated
with check (bucket_id = 'professional-assets' and (select private.staff_role()) = 'doctor'
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$');
create policy professional_assets_doctor_delete on storage.objects for delete to authenticated
using (bucket_id = 'professional-assets' and (select private.staff_role()) = 'doctor');

create function public.record_media_event(action text, resource_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.staff_role() is distinct from 'doctor' or action not in ('create','delete') then
    raise exception 'Doctor media action required' using errcode = '42501';
  end if;
  insert into public.audit_logs(actor_id, action, resource_type, resource_id)
    values(auth.uid(), action, 'media', resource_id);
end;
$$;
revoke all on function public.record_media_event(text, uuid) from public;
grant execute on function public.record_media_event(text, uuid) to authenticated;

commit;
