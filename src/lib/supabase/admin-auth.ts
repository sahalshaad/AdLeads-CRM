import type { SupabaseClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import { createAdminClient } from './admin';
import { isSupabaseConfigured } from './config';
import { createClient } from './server';

// =============================================================================
// Server-Only Platform Admin Authentication & Audit Logging
// =============================================================================
// NEVER import this file in a Client Component.
// Every /admin page, server action, and /api/admin route must call these helpers.

export interface AdminContext {
  userId: string;
  userEmail: string;
  adminClient: SupabaseClient;
}

// Checks whether the currently signed-in user is listed in `platform_admins`.
// Returns null if they are not logged in, not an admin, or env keys are missing.
export async function getPlatformAdmin(): Promise<AdminContext | null> {
  if (typeof window !== 'undefined') {
    throw new Error('getPlatformAdmin() must only run on the server.');
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const adminClient = createAdminClient();
  const { data: adminRow, error } = await adminClient
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !adminRow) {
    return null;
  }

  return {
    userId: user.id,
    userEmail: user.email ?? '',
    adminClient,
  };
}

// Used by /admin Server Components.
// Non-admins (and logged-out visitors) immediately receive a 404 page.
export async function requirePlatformAdmin(): Promise<AdminContext> {
  const admin = await getPlatformAdmin();
  if (!admin) {
    notFound();
  }
  return admin;
}

// Records every admin action in `admin_audit_log` (who, what, when).
export async function logAdminAction(
  admin: AdminContext,
  params: {
    action: string;
    targetType?: string;
    targetId?: string;
    details?: Record<string, unknown>;
  }
): Promise<void> {
  const { error } = await admin.adminClient.from('admin_audit_log').insert({
    admin_user_id: admin.userId,
    admin_email: admin.userEmail,
    action: params.action,
    target_type: params.targetType ?? null,
    target_id: params.targetId ?? null,
    details: params.details ?? null,
  });

  if (error) {
    console.error('Failed to write admin_audit_log:', error.message);
  }
}

// Loads all auth users by paging through Supabase Auth Admin API (1000 per page).
export async function listAllAuthUsers(adminClient: SupabaseClient) {
  const allUsers = [];
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } = await adminClient.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(`Failed to list auth users: ${error.message}`);
    }

    const batch = data?.users ?? [];
    allUsers.push(...batch);

    if (batch.length < perPage) {
      break;
    }
    page += 1;
  }

  return allUsers;
}
