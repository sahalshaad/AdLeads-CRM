-- =============================================================================
-- AdLeads CRM — Initial Database Schema & Row Level Security (RLS)
-- =============================================================================
-- Paste this entire script into the Supabase SQL Editor and click "Run".
-- It creates all tables, turns on Row Level Security (so businesses can only
-- see their own data), and sets up an automatic trigger when a new user signs up.
-- =============================================================================

-- Enable UUID generation helper
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

-- Workspaces: Each client business gets its own workspace.
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Workspace Members: Links Supabase auth users to workspaces with a role.
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'member')) default 'member',
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- Stages: Customizable pipeline columns for each workspace (e.g., New, Contacted, Sold).
create table if not exists public.stages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  position integer not null default 0,
  color text not null default '#78716c',
  created_at timestamptz not null default now()
);

-- Leads: Potential customers captured manually or from ad platforms later.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  source text not null check (
    source in ('facebook', 'instagram', 'snapchat', 'google', 'tiktok', 'manual', 'other')
  ) default 'manual',
  campaign_name text,
  ad_name text,
  stage_id uuid references public.stages(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

-- Custom Fields: Extra fields each business can define (e.g., "Budget", "City").
create table if not exists public.custom_fields (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  label text not null,
  type text not null check (type in ('text', 'number', 'date')) default 'text',
  created_at timestamptz not null default now()
);

-- Lead Custom Values: Stores the value of a custom field for a specific lead.
create table if not exists public.lead_custom_values (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  custom_field_id uuid not null references public.custom_fields(id) on delete cascade,
  value text,
  unique (lead_id, custom_field_id)
);

-- Helpful indexes so queries stay fast as leads grow
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_stages_workspace_pos on public.stages(workspace_id, position);
create index if not exists idx_leads_workspace_created on public.leads(workspace_id, created_at desc);
create index if not exists idx_leads_stage on public.leads(stage_id);
create index if not exists idx_custom_fields_workspace on public.custom_fields(workspace_id);
create index if not exists idx_lead_custom_values_lead on public.lead_custom_values(lead_id);

-- -----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY (RLS) HELPERS
-- -----------------------------------------------------------------------------
-- We use SECURITY DEFINER functions so RLS policies can check membership
-- without triggering infinite recursion on workspace_members.

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = target_workspace_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_owner(target_workspace_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = target_workspace_id
      and user_id = auth.uid()
      and role = 'owner'
  );
$$;

-- -----------------------------------------------------------------------------
-- 3. ENABLE ROW LEVEL SECURITY ON EVERY TABLE
-- -----------------------------------------------------------------------------

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.stages enable row level security;
alter table public.leads enable row level security;
alter table public.custom_fields enable row level security;
alter table public.lead_custom_values enable row level security;

-- Workspaces policies: members can read; owners can update workspace details.
drop policy if exists "Members can view their workspaces" on public.workspaces;
create policy "Members can view their workspaces"
  on public.workspaces for select
  using (public.is_workspace_member(id));

drop policy if exists "Owners can update their workspaces" on public.workspaces;
create policy "Owners can update their workspaces"
  on public.workspaces for update
  using (public.is_workspace_owner(id))
  with check (public.is_workspace_owner(id));

-- Workspace Members policies: members can see teammates; owners can manage members.
drop policy if exists "Members can view workspace members" on public.workspace_members;
create policy "Members can view workspace members"
  on public.workspace_members for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Owners can add workspace members" on public.workspace_members;
create policy "Owners can add workspace members"
  on public.workspace_members for insert
  with check (public.is_workspace_owner(workspace_id));

drop policy if exists "Owners can update workspace members" on public.workspace_members;
create policy "Owners can update workspace members"
  on public.workspace_members for update
  using (public.is_workspace_owner(workspace_id))
  with check (public.is_workspace_owner(workspace_id));

drop policy if exists "Owners can remove workspace members" on public.workspace_members;
create policy "Owners can remove workspace members"
  on public.workspace_members for delete
  using (public.is_workspace_owner(workspace_id));

-- Stages policies: any member of the workspace can read and manage stages.
drop policy if exists "Members can view stages" on public.stages;
create policy "Members can view stages"
  on public.stages for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can create stages" on public.stages;
create policy "Members can create stages"
  on public.stages for insert
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can update stages" on public.stages;
create policy "Members can update stages"
  on public.stages for update
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete stages" on public.stages;
create policy "Members can delete stages"
  on public.stages for delete
  using (public.is_workspace_member(workspace_id));

-- Leads policies: any member of the workspace can read and write leads.
drop policy if exists "Members can view leads" on public.leads;
create policy "Members can view leads"
  on public.leads for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can create leads" on public.leads;
create policy "Members can create leads"
  on public.leads for insert
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can update leads" on public.leads;
create policy "Members can update leads"
  on public.leads for update
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete leads" on public.leads;
create policy "Members can delete leads"
  on public.leads for delete
  using (public.is_workspace_member(workspace_id));

-- Custom Fields policies: any member of the workspace can read and manage custom fields.
drop policy if exists "Members can view custom fields" on public.custom_fields;
create policy "Members can view custom fields"
  on public.custom_fields for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can create custom fields" on public.custom_fields;
create policy "Members can create custom fields"
  on public.custom_fields for insert
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can update custom fields" on public.custom_fields;
create policy "Members can update custom fields"
  on public.custom_fields for update
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete custom fields" on public.custom_fields;
create policy "Members can delete custom fields"
  on public.custom_fields for delete
  using (public.is_workspace_member(workspace_id));

-- Lead Custom Values policies: access is granted if the user belongs to the lead's workspace
-- and the custom field belongs to that same workspace.
drop policy if exists "Members can view lead custom values" on public.lead_custom_values;
create policy "Members can view lead custom values"
  on public.lead_custom_values for select
  using (
    exists (
      select 1
      from public.leads l
      where l.id = lead_custom_values.lead_id
        and public.is_workspace_member(l.workspace_id)
    )
  );

drop policy if exists "Members can insert lead custom values" on public.lead_custom_values;
create policy "Members can insert lead custom values"
  on public.lead_custom_values for insert
  with check (
    exists (
      select 1
      from public.leads l
      join public.custom_fields cf on cf.id = lead_custom_values.custom_field_id
      where l.id = lead_custom_values.lead_id
        and cf.workspace_id = l.workspace_id
        and public.is_workspace_member(l.workspace_id)
    )
  );

drop policy if exists "Members can update lead custom values" on public.lead_custom_values;
create policy "Members can update lead custom values"
  on public.lead_custom_values for update
  using (
    exists (
      select 1
      from public.leads l
      where l.id = lead_custom_values.lead_id
        and public.is_workspace_member(l.workspace_id)
    )
  )
  with check (
    exists (
      select 1
      from public.leads l
      join public.custom_fields cf on cf.id = lead_custom_values.custom_field_id
      where l.id = lead_custom_values.lead_id
        and cf.workspace_id = l.workspace_id
        and public.is_workspace_member(l.workspace_id)
    )
  );

drop policy if exists "Members can delete lead custom values" on public.lead_custom_values;
create policy "Members can delete lead custom values"
  on public.lead_custom_values for delete
  using (
    exists (
      select 1
      from public.leads l
      where l.id = lead_custom_values.lead_id
        and public.is_workspace_member(l.workspace_id)
    )
  );

-- -----------------------------------------------------------------------------
-- 4. AUTOMATIC WORKSPACE + DEFAULT STAGES ON SIGN UP
-- -----------------------------------------------------------------------------
-- Runs automatically whenever a new user is created in auth.users.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
  chosen_name text;
begin
  -- Use the business name passed during sign up, or fall back to their email prefix
  chosen_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'workspace_name'), ''),
    split_part(new.email, '@', 1) || '''s Workspace'
  );

  -- 1) Create the new workspace
  insert into public.workspaces (name)
  values (chosen_name)
  returning id into new_workspace_id;

  -- 2) Add the new user as the workspace owner
  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, new.id, 'owner');

  -- 3) Create the 5 default pipeline stages
  insert into public.stages (workspace_id, name, position, color)
  values
    (new_workspace_id, 'New', 0, '#3b82f6'),
    (new_workspace_id, 'Contacted', 1, '#f59e0b'),
    (new_workspace_id, 'Interested', 2, '#8b5cf6'),
    (new_workspace_id, 'Sold', 3, '#10b981'),
    (new_workspace_id, 'Lost', 4, '#78716c');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
