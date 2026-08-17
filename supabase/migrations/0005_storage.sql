-- =====================================================================
-- PWS Website — Migration 0005: Storage buckets & policies
--
-- Buckets:
--   pws-public-media  — gallery images, event covers, news covers, team
--                        photos. Publicly readable (site displays them
--                        directly via public URLs), writable only by
--                        active admins.
--
-- File-type/size validation is enforced here at the bucket level AND
-- again in the API route (defense in depth) — see
-- src/app/api/admin/gallery/upload/route.ts.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pws-public-media',
  'pws-public-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access to the media bucket (site needs to display images
-- without a signed URL round-trip).
create policy storage_public_read on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'pws-public-media');

-- Only active admins may upload.
create policy storage_admin_insert on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'pws-public-media'
    and public.has_content_permission()
  );

-- Only active admins may update (e.g. replace) objects.
create policy storage_admin_update on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'pws-public-media'
    and public.has_content_permission()
  )
  with check (
    bucket_id = 'pws-public-media'
    and public.has_content_permission()
  );

-- Only active admins may delete objects.
create policy storage_admin_delete on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'pws-public-media'
    and public.has_content_permission()
  );
