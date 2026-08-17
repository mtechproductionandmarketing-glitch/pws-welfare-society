-- =====================================================================
-- PWS Website — Migration 0003: Auth helper functions
-- Centralized role-check functions used throughout RLS policies.
-- SECURITY DEFINER + fixed search_path so they can read public.admins
-- even when the calling role's own RLS would otherwise block it,
-- without being hijackable via search_path tricks.
-- =====================================================================

-- Is the current auth.uid() an active admin (either role)?
create or replace function public.is_active_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where id = auth.uid() and is_active = true
  );
$$;

-- Is the current auth.uid() an active super_admin?
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where id = auth.uid() and is_active = true and role = 'super_admin'
  );
$$;

-- Is the current auth.uid() an active editor OR super_admin (i.e. any active admin)?
-- Alias kept for readability in policies that specifically mean "content permission".
create or replace function public.has_content_permission()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.is_active_admin();
$$;

comment on function public.is_active_admin() is 'True if the JWT caller has an active admins row (any role). Used to gate all admin-only RLS policies.';
comment on function public.is_super_admin() is 'True if the JWT caller has an active admins row with role=super_admin. Used to gate Super-Admin-only RLS policies (admin user management, audit log deletes).';
