-- =============================================================================
-- AdLeads CRM — Step 4 Migration: Platform Admins, Audit Log & Workspace Status
-- =============================================================================
-- Run this in Supabase Dashboard -> SQL Editor -> New query.
-- Do NOT re-run 001, 002, or 003; this migration only adds admin & suspension support.
-- =============================================================================

-- 1) Platform Admins table
-- RLS is enabled with NO policies for normal users so nobody can read or edit it
-- from the browser. Only server-side code with SUPABASE_SERVICE_ROLE_KEY can check it.
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;

-- 2) Admin Audit Log table
-- Records every admin action (who did what and when). Locked down via RLS.
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users(id) on delete set null,
  admin_email text,
  action text not null,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_log_created_at
  on public.admin_audit_log(created_at desc);

alter table public.admin_audit_log enable row level security;

-- 3) Add status column to workspaces ('active' or 'suspended')
alter table public.workspaces
  add column if not exists status text not null default 'active'
  check (status in ('active', 'suspended'));

create index if not exists idx_workspaces_status
  on public.workspaces(status);

-- 4) Helper function to check whether a workspace is active (used by RLS)
create or replace function public.is_workspace_active(target_workspace_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.workspaces
    where id = target_workspace_id
      and status = 'active'
  );
$$;

-- 5) Restrictive RLS policies for suspended workspaces
-- Note: We still allow members to SELECT their own workspace row so the app
-- can read status = 'suspended' and show the "Account suspended" page.
-- All workspace data (leads, stages, custom fields, updates) is blocked by RLS.

drop policy if exists "Block suspended workspace updates" on public.workspaces;
create policy "Block suspended workspace updates"
  on public.workspaces
  as restrictive
  for update
  using (status = 'active')
  with check (status = 'active');

drop policy if exists "Block suspended workspace member writes" on public.workspace_members;
create policy "Block suspended workspace member writes"
  on public.workspace_members
  as restrictive
  for insert
  with check (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace member updates" on public.workspace_members;
create policy "Block suspended workspace member updates"
  on public.workspace_members
  as restrictive
  for update
  using (public.is_workspace_active(workspace_id))
  with check (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace member deletes" on public.workspace_members;
create policy "Block suspended workspace member deletes"
  on public.workspace_members
  as restrictive
  for delete
  using (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace stages" on public.stages;
create policy "Block suspended workspace stages"
  on public.stages
  as restrictive
  for all
  using (public.is_workspace_active(workspace_id))
  with check (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace leads" on public.leads;
create policy "Block suspended workspace leads"
  on public.leads
  as restrictive
  for all
  using (public.is_workspace_active(workspace_id))
  with check (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace custom fields" on public.custom_fields;
create policy "Block suspended workspace custom fields"
  on public.custom_fields
  as restrictive
  for all
  using (public.is_workspace_active(workspace_id))
  with check (public.is_workspace_active(workspace_id));

drop policy if exists "Block suspended workspace lead custom values" on public.lead_custom_values;
create policy "Block suspended workspace lead custom values"
  on public.lead_custom_values
  as restrictive
  for all
  using (
    exists (
      select 1
      from public.leads l
      where l.id = lead_custom_values.lead_id
        and public.is_workspace_active(l.workspace_id)
    )
  )
  with check (
    exists (
      select 1
      from public.leads l
      where l.id = lead_custom_values.lead_id
        and public.is_workspace_active(l.workspace_id)
    )
  );
