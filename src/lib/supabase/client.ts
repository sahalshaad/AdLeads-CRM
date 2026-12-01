'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv } from './config';

// Creates a Supabase client for Client Components (runs in the browser).
// Use this inside interactive components like forms, drag-and-drop, and settings.
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
