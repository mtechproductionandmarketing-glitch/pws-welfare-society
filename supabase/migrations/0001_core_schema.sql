-- =====================================================================
-- PWS Website — Migration 0001: Core Schema
-- Tables, enums, constraints, indexes.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type admin_role as enum ('super_admin', 'editor');
create type event_status as enum ('upcoming', 'past', 'cancelled');
create type news_status as enum ('draft', 'published');
create type message_form_type as enum ('contact', 'volunteer', 'partner');
create type message_status as enum ('unread', 'read', 'archived');

-- ---------------------------------------------------------------------
-- admins
-- id matches auth.users.id (1:1 with Supabase Auth)
-- ---------------------------------------------------------------------
create table public.admins (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text not null,
  email        text not null unique,
  role         admin_role not null default 'editor',
  is_active    boolean not null default true,
  mfa_enforced boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.admins is 'Admin/editor accounts. 1:1 with auth.users. Never store passwords here — Supabase Auth owns credentials.';

-- ---------------------------------------------------------------------
-- albums (supporting table for gallery grouping)
-- ---------------------------------------------------------------------
create table public.albums (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  sort_order  integer not null default 0,
  created_by  uuid references public.admins(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- gallery_images
-- ---------------------------------------------------------------------
create table public.gallery_images (
  id           uuid primary key default gen_random_uuid(),
  album_id     uuid references public.albums(id) on delete set null,
  event_id     uuid, -- FK added after events table exists
  storage_path text not null,
  caption      text,
  alt_text     text not null default '',
  sort_order   integer not null default 0,
  uploaded_by  uuid references public.admins(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- programs (What We Do)
-- ---------------------------------------------------------------------
create table public.programs (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  slug        text not null unique,
  summary     text,
  description text,
  cover_image_path text,
  sort_order  integer not null default 0,
  is_published boolean not null default true,
  created_by  uuid references public.admins(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint programs_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

-- ---------------------------------------------------------------------
-- events
-- ---------------------------------------------------------------------
create table public.events (
  id               uuid primary key default gen_random_uuid(),
  program_id       uuid references public.programs(id) on delete set null,
  title            text not null,
  slug             text not null unique,
  description      text,
  cover_image_path text,
  location         text,
  start_at         timestamptz not null,
  end_at           timestamptz,
  status           event_status not null default 'upcoming',
  created_by       uuid references public.admins(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint events_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint events_end_after_start check (end_at is null or end_at >= start_at)
);

-- Now that events exists, wire gallery_images.event_id
alter table public.gallery_images
  add constraint gallery_images_event_id_fkey
  foreign key (event_id) references public.events(id) on delete set null;

create index idx_gallery_images_event_id on public.gallery_images(event_id);
create index idx_gallery_images_album_id on public.gallery_images(album_id);
create index idx_gallery_images_sort_order on public.gallery_images(sort_order);

-- ---------------------------------------------------------------------
-- news_updates
-- ---------------------------------------------------------------------
create table public.news_updates (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  slug             text not null unique,
  excerpt          text,
  content          text not null default '',
  cover_image_path text,
  status           news_status not null default 'draft',
  published_at     timestamptz,
  author_id        uuid references public.admins(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint news_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint news_published_at_required check (
    (status = 'published' and published_at is not null) or (status = 'draft')
  )
);

-- ---------------------------------------------------------------------
-- team_members
-- ---------------------------------------------------------------------
create table public.team_members (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  role_title  text not null,
  photo_path  text,
  bio         text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_by  uuid references public.admins(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- contact_messages (contact / volunteer / partner forms)
-- ---------------------------------------------------------------------
create table public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text not null,
  phone        text,
  department_batch text,
  subject      text,
  message      text not null,
  form_type    message_form_type not null default 'contact',
  status       message_status not null default 'unread',
  created_at   timestamptz not null default now(),
  constraint contact_messages_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint contact_messages_name_len check (char_length(name) between 1 and 200),
  constraint contact_messages_message_len check (char_length(message) between 1 and 5000)
);

create index idx_contact_messages_status on public.contact_messages(status);
create index idx_contact_messages_form_type on public.contact_messages(form_type);
create index idx_contact_messages_created_at on public.contact_messages(created_at desc);

-- ---------------------------------------------------------------------
-- newsletter_subscribers
-- ---------------------------------------------------------------------
create table public.newsletter_subscribers (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  is_active      boolean not null default true,
  subscribed_at  timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint newsletter_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- ---------------------------------------------------------------------
-- audit_log
-- ---------------------------------------------------------------------
create table public.audit_log (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references public.admins(id) on delete set null,
  action      text not null,
  table_name  text not null,
  record_id   uuid,
  metadata    jsonb,
  created_at  timestamptz not null default now()
);

create index idx_audit_log_admin_id on public.audit_log(admin_id);
create index idx_audit_log_table_name on public.audit_log(table_name);
create index idx_audit_log_created_at on public.audit_log(created_at desc);

-- ---------------------------------------------------------------------
-- Indexes for common query patterns
-- ---------------------------------------------------------------------
create index idx_events_status on public.events(status);
create index idx_events_start_at on public.events(start_at desc);
create index idx_events_slug on public.events(slug);
create index idx_news_status on public.news_updates(status);
create index idx_news_published_at on public.news_updates(published_at desc);
create index idx_news_slug on public.news_updates(slug);
create index idx_team_sort_order on public.team_members(sort_order);
create index idx_programs_slug on public.programs(slug);
create index idx_newsletter_is_active on public.newsletter_subscribers(is_active);
