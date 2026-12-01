import { createClient } from '@supabase/supabase-js';

// =============================================================================
// Server-Only Supabase Admin Client (Service Role)
// =============================================================================
// Bypasses Row Level Security so background webhooks and token handlers can
// read/write meta_connections, meta_webhook_events, and insert leads.
// NEVER import this file in any Client Component!

export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createAdminClient() must only be called on the server.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment variables.'
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
