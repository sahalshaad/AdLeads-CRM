import { redirect } from 'next/navigation';
import { getPlatformAdmin } from './admin-auth';
import { createClient } from './server';
import type { Workspace, WorkspaceRole } from '@/types/database';

export interface WorkspaceContext {
  userId: string;
  userEmail: string;
  workspace: Workspace;
  role: WorkspaceRole;
}

// Loads the logged-in user and their active workspace on the server.
// If the user is not logged in, this automatically redirects to /login.
export async function requireWorkspaceContext(): Promise<WorkspaceContext> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Look up which workspace this user belongs to.
  // Thanks to RLS, a user can only read rows for their own workspaces.
  const { data: membership, error } = await supabase
    .from('workspace_members')
    .select('role, workspace:workspaces(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    redirect('/workspace-setup?reason=missing_tables');
  }

  if (!membership || !membership.workspace) {
    // Pure platform admins without a customer workspace should land on /admin
    const platformAdmin = await getPlatformAdmin();
    if (platformAdmin) {
      redirect('/admin');
    }
    redirect('/workspace-setup?reason=no_workspace');
  }

  // Supabase returns joined single relations either as an object or 1-item array depending on schema inference
  const rawWorkspace = Array.isArray(membership.workspace)
    ? membership.workspace[0]
    : membership.workspace;

  const workspace: Workspace = {
    ...rawWorkspace,
    default_country_code: rawWorkspace.default_country_code ?? '91',
    status: rawWorkspace.status ?? 'active',
  };

  // Block suspended workspaces on the server before rendering any CRM page
  if (workspace.status === 'suspended') {
    redirect('/suspended');
  }

  return {
    userId: user.id,
    userEmail: user.email ?? '',
    workspace,
    role: membership.role as WorkspaceRole,
  };
}
