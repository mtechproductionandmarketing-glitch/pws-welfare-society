-- =====================================================================
-- PWS Website — Migration 0004: Row Level Security
--
-- Rules enforced throughout:
--  - RLS is enabled on EVERY table, no exceptions.
--  - anon/authenticated (public) role: read-only, published content only.
--  - anon may INSERT into contact_messages / newsletter_subscribers only
--    (narrow column set enforced at the API layer too), and can NEVER
--    read those tables back.
--  - Any authenticated admin (editor or super_admin) can do content CRUD.
--  - Only super_admin can manage the admins table and delete audit_log.
--  - audit_log is insert-only for the trigger (security definer) and
--    read-only for admins; no admin can UPDATE or DELETE audit rows.
-- =====================================================================

alter table public.admins enable row level security;
alter table public.albums enable row level security;
alter table public.gallery_images enable row level security;
alter table public.programs enable row level security;
alter table public.events enable row level security;
alter table public.news_updates enable row level security;
alter table public.team_members enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.audit_log enable row level security;

-- ---------------------------------------------------------------------
-- admins
-- Public: no access at all.
-- Admin: any active admin can read the admin list (needed for "author"
--        display etc.), but only super_admin can write.
-- An admin may always read their own row (needed for login/role checks
-- before is_active is confirmed elsewhere).
-- ---------------------------------------------------------------------
create policy admins_select_own on public.admins
  for select
  to authenticated
  using (id = auth.uid());

create policy admins_select_all_if_admin on public.admins
  for select
  to authenticated
  using (public.is_active_admin());

create policy admins_insert_super_admin_only on public.admins
  for insert
  to authenticated
  with check (public.is_super_admin());

create policy admins_update_super_admin_only on public.admins
  for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy admins_delete_super_admin_only on public.admins
  for delete
  to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------
-- albums — admin-managed grouping, not directly public-facing but
-- readable so public gallery queries can join album titles.
-- ---------------------------------------------------------------------
create policy albums_select_public on public.albums
  for select
  to anon, authenticated
  using (true);

create policy albums_write_admin on public.albums
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy albums_update_admin on public.albums
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy albums_delete_admin on public.albums
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- gallery_images
-- Public: read all (gallery is public-facing in its entirety per SRD).
-- Admin: full CRUD.
-- ---------------------------------------------------------------------
create policy gallery_select_public on public.gallery_images
  for select
  to anon, authenticated
  using (true);

create policy gallery_insert_admin on public.gallery_images
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy gallery_update_admin on public.gallery_images
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy gallery_delete_admin on public.gallery_images
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- programs
-- Public: only published programs.
-- Admin: full CRUD + can read unpublished/drafts.
-- ---------------------------------------------------------------------
create policy programs_select_published on public.programs
  for select
  to anon, authenticated
  using (is_published = true);

create policy programs_select_admin_all on public.programs
  for select
  to authenticated
  using (public.has_content_permission());

create policy programs_insert_admin on public.programs
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy programs_update_admin on public.programs
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy programs_delete_admin on public.programs
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- events
-- Public: can read all statuses (upcoming/past/cancelled are all
-- publicly listed per SRD 4.4, cancelled events shown as cancelled).
-- Admin: full CRUD.
-- ---------------------------------------------------------------------
create policy events_select_public on public.events
  for select
  to anon, authenticated
  using (true);

create policy events_insert_admin on public.events
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy events_update_admin on public.events
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy events_delete_admin on public.events
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- news_updates
-- Public: only published articles.
-- Admin: full CRUD + can read drafts.
-- ---------------------------------------------------------------------
create policy news_select_published on public.news_updates
  for select
  to anon, authenticated
  using (status = 'published');

create policy news_select_admin_all on public.news_updates
  for select
  to authenticated
  using (public.has_content_permission());

create policy news_insert_admin on public.news_updates
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy news_update_admin on public.news_updates
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy news_delete_admin on public.news_updates
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- team_members
-- Public: only active members.
-- Admin: full CRUD.
-- ---------------------------------------------------------------------
create policy team_select_active on public.team_members
  for select
  to anon, authenticated
  using (is_active = true);

create policy team_select_admin_all on public.team_members
  for select
  to authenticated
  using (public.has_content_permission());

create policy team_insert_admin on public.team_members
  for insert
  to authenticated
  with check (public.has_content_permission());

create policy team_update_admin on public.team_members
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy team_delete_admin on public.team_members
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- contact_messages
-- Public: INSERT only, no SELECT/UPDATE/DELETE ever.
-- Admin: full read/update (mark read/archived); delete allowed for
--        content-permission admins per SRD 13 ("delete if appropriate").
-- ---------------------------------------------------------------------
create policy contact_messages_insert_public on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 200
    and char_length(message) between 1 and 5000
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );

create policy contact_messages_select_admin on public.contact_messages
  for select
  to authenticated
  using (public.has_content_permission());

create policy contact_messages_update_admin on public.contact_messages
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy contact_messages_delete_admin on public.contact_messages
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- newsletter_subscribers
-- Public: INSERT only (their own email), no SELECT ever.
-- Admin: full read/update/delete (unsubscribe on request, export).
-- ---------------------------------------------------------------------
create policy newsletter_insert_public on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

create policy newsletter_select_admin on public.newsletter_subscribers
  for select
  to authenticated
  using (public.has_content_permission());

create policy newsletter_update_admin on public.newsletter_subscribers
  for update
  to authenticated
  using (public.has_content_permission())
  with check (public.has_content_permission());

create policy newsletter_delete_admin on public.newsletter_subscribers
  for delete
  to authenticated
  using (public.has_content_permission());

-- ---------------------------------------------------------------------
-- audit_log
-- No one gets direct INSERT (the SECURITY DEFINER trigger function
-- writes rows regardless of RLS since it runs as the function owner).
-- Read: any active admin. Update: nobody. Delete: super_admin only,
-- per SRD 16 ("not casually editable/deletable by normal admins").
-- ---------------------------------------------------------------------
create policy audit_log_select_admin on public.audit_log
  for select
  to authenticated
  using (public.is_active_admin());

create policy audit_log_delete_super_admin_only on public.audit_log
  for delete
  to authenticated
  using (public.is_super_admin());

-- Deliberately no INSERT/UPDATE policy for any role: writes happen only
-- through the SECURITY DEFINER trigger function, never directly.
