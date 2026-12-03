-- =============================================================================
-- AdLeads CRM — Step 3 Migration: Public Early Access Waitlist Table
-- =============================================================================
-- Run this in Supabase Dashboard -> SQL Editor -> New query.
-- Do NOT re-run 001_initial_schema.sql or 002_meta_and_whatsapp.sql.
-- =============================================================================

-- 1) Create the waitlist table to store early access signups from the landing page
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  business_type text not null,
  message text,
  created_at timestamptz not null default now()
);

-- Index on created_at so you can view newest signups first in Supabase
create index if not exists idx_waitlist_created_at
  on public.waitlist(created_at desc);

-- 2) Turn on Row Level Security (RLS)
alter table public.waitlist enable row level security;

-- 3) Public insert only: anyone visiting the landing page can submit the form,
--    and NO one can read, update, or delete waitlist rows from the browser.
--    (You can still view all rows inside the Supabase Table Editor.)
drop policy if exists "Anyone can insert into waitlist" on public.waitlist;

create policy "Anyone can insert into waitlist"
  on public.waitlist
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and char_length(trim(email)) between 3 and 254
    and char_length(trim(phone)) between 5 and 40
    and char_length(trim(business_type)) between 2 and 100
    and (message is null or char_length(message) <= 2000)
  );
