-- =====================================================================
-- PWS Website — Migration 0002: Triggers
-- updated_at maintenance + automatic audit logging on admin writes
-- =====================================================================

-- ---------------------------------------------------------------------
-- Generic updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_admins_updated_at
  before update on public.admins
  for each row execute function public.set_updated_at();

create trigger trg_albums_updated_at
  before update on public.albums
  for each row execute function public.set_updated_at();

create trigger trg_gallery_images_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();

create trigger trg_programs_updated_at
  before update on public.programs
  for each row execute function public.set_updated_at();

create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger trg_news_updated_at
  before update on public.news_updates
  for each row execute function public.set_updated_at();

create trigger trg_team_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Automatic audit logging
-- Fires on INSERT/UPDATE/DELETE for admin-managed content tables.
-- Uses auth.uid() to identify the acting admin. Runs as SECURITY DEFINER
-- so it can write to audit_log regardless of the caller's own RLS grants,
-- but it ONLY ever inserts an audit row — it does not expose or modify
-- any other data.
-- ---------------------------------------------------------------------
create or replace function public.log_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  acting_admin uuid;
  action_name text;
  rec_id uuid;
begin
  acting_admin := auth.uid();

  if tg_op = 'INSERT' then
    action_name := 'CREATE_' || upper(tg_table_name);
    rec_id := new.id;
  elsif tg_op = 'UPDATE' then
    action_name := 'UPDATE_' || upper(tg_table_name);
    rec_id := new.id;
  elsif tg_op = 'DELETE' then
    action_name := 'DELETE_' || upper(tg_table_name);
    rec_id := old.id;
  end if;

  insert into public.audit_log (admin_id, action, table_name, record_id)
  values (acting_admin, action_name, tg_table_name, rec_id);

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger trg_audit_gallery_images
  after insert or update or delete on public.gallery_images
  for each row execute function public.log_audit_event();

create trigger trg_audit_events
  after insert or update or delete on public.events
  for each row execute function public.log_audit_event();

create trigger trg_audit_news
  after insert or update or delete on public.news_updates
  for each row execute function public.log_audit_event();

create trigger trg_audit_team
  after insert or update or delete on public.team_members
  for each row execute function public.log_audit_event();

create trigger trg_audit_programs
  after insert or update or delete on public.programs
  for each row execute function public.log_audit_event();

create trigger trg_audit_admins
  after insert or update or delete on public.admins
  for each row execute function public.log_audit_event();

-- ---------------------------------------------------------------------
-- News: auto-set published_at when status flips to 'published'
-- ---------------------------------------------------------------------
create or replace function public.set_news_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and (old.status is distinct from 'published') and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger trg_news_set_published_at
  before update on public.news_updates
  for each row execute function public.set_news_published_at();

create or replace function public.set_news_published_at_on_insert()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger trg_news_set_published_at_insert
  before insert on public.news_updates
  for each row execute function public.set_news_published_at_on_insert();
