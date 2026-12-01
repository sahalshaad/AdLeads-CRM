-- =============================================================================
-- AdLeads CRM — Step 2 Migration: Meta Lead Ads & WhatsApp Country Code
-- =============================================================================
-- Run this in Supabase Dashboard -> SQL Editor -> New query.
-- Do NOT re-run 001_initial_schema.sql; this migration only adds Step 2 objects.
-- =============================================================================

-- 1) Add default country code to workspaces (defaults to India +91)
alter table public.workspaces
  add column if not exists default_country_code text not null default '91';

-- 2) Add Meta tracking columns to leads
-- meta_leadgen_id is unique so the same Meta lead is never saved twice.
alter table public.leads
  add column if not exists meta_leadgen_id text unique,
  add column if not exists meta_form_id text,
  add column if not exists meta_page_id text;

create index if not exists idx_leads_meta_page on public.leads(meta_page_id);

-- 3) Connected Facebook Pages per workspace
-- SECURITY: Encrypted Page access tokens are stored here. RLS is enabled with
-- NO read/write policies for normal users so tokens are never exposed to browsers.
-- Only server-side API routes using SUPABASE_SERVICE_ROLE_KEY can access this table.
create table if not exists public.meta_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  page_id text not null,
  page_name text not null,
  encrypted_access_token text not null,
  status text not null default 'connected' check (status in ('connected', 'disconnected', 'error')),
  last_lead_at timestamptz,
  created_at timestamptz not null default now(),
  unique (workspace_id, page_id)
);

create index if not exists idx_meta_connections_page_id on public.meta_connections(page_id);
create index if not exists idx_meta_connections_workspace on public.meta_connections(workspace_id);

alter table public.meta_connections enable row level security;

-- 4) Debug log for incoming Meta webhook payloads
-- Also locked down via RLS (server-side service role access only).
create table if not exists public.meta_webhook_events (
  id uuid primary key default gen_random_uuid(),
  raw_payload jsonb not null,
  processed boolean not null default false,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_meta_webhook_events_created on public.meta_webhook_events(created_at desc);

alter table public.meta_webhook_events enable row level security;
