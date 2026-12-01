# AdLeads CRM

A clean, multi-tenant CRM web app for businesses running paid ads (Meta, Snapchat, Google, TikTok, and manual leads). Each business gets its own isolated workspace powered by Supabase Row Level Security (RLS).

## Tech Stack

- **Next.js (App Router)** + TypeScript + Tailwind CSS
- **Supabase** (Email/Password Auth, Postgres Database, Row Level Security)
- **Vercel-ready** deployment

## Features (Version 1)

- **Multi-tenant Workspaces & RLS:** Each signup automatically creates an isolated workspace and 5 default pipeline stages (`New`, `Contacted`, `Interested`, `Sold`, `Lost`).
- **Leads Table:** Search by name, phone, email, campaign, or ad name; filter by source platform and pipeline stage.
- **Add Lead Form:** Capture name, phone, email, source, initial stage, campaign name, ad name, notes, and custom fields.
- **Lead Detail Page:** Edit lead details, change stage via dropdown, update notes, and manage custom field values.
- **Pipeline Kanban Board:** Drag and drop leads between stages (with keyboard/mobile stage dropdown fallback).
- **Settings:** Rename workspace, add/rename/recolor/reorder/delete pipeline stages, and manage custom lead fields (`text`, `number`, `date`).

## Local Setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In your Supabase Dashboard, open **SQL Editor**, paste the contents of `supabase/migrations/001_initial_schema.sql`, and click **Run**.
3. Copy `.env.example` to `.env.local` and fill in your Supabase URL and Anon Key:
   ```bash
   cp .env.example .env.local
   ```
4. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).
