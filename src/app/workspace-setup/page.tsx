import { readFile } from 'fs/promises';
import path from 'path';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getPlatformAdmin } from '@/lib/supabase/admin-auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { SetupRequiredBanner } from '@/components/SetupRequiredBanner';
import { WorkspaceSetupClient } from '@/components/WorkspaceSetupClient';

export const dynamic = 'force-dynamic';

export default async function WorkspaceSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredBanner />;
  }

  const { reason = 'missing_tables' } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // If the workspace actually exists now, send them straight to /leads
  const { data: membership, error } = await supabase
    .from('workspace_members')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle();

  if (!error && membership) {
    redirect('/leads');
  }

  // Pure platform admins without a customer workspace go straight to /admin
  const platformAdmin = await getPlatformAdmin();
  if (platformAdmin) {
    redirect('/admin');
  }

  // Read the SQL migration file so the user can copy it with one click
  let migrationSql: string | null = null;
  try {
    migrationSql = await readFile(
      path.join(process.cwd(), 'supabase', 'migrations', '001_initial_schema.sql'),
      'utf8'
    );
  } catch {
    migrationSql = null;
  }

  return (
    <WorkspaceSetupClient
      reason={error ? 'missing_tables' : reason}
      userEmail={user.email ?? null}
      migrationSql={migrationSql}
    />
  );
}
