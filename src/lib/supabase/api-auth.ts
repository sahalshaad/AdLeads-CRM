import { createClient } from './server';

// Helper for authenticated API route handlers (returns null instead of redirecting).
// Also blocks requests if the user's workspace is suspended.
export async function getAuthenticatedWorkspace(): Promise<{
  userId: string;
  workspaceId: string;
} | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id, workspace:workspaces(status)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!membership?.workspace_id) return null;

  const rawWorkspace = Array.isArray(membership.workspace)
    ? membership.workspace[0]
    : membership.workspace;

  if (rawWorkspace?.status === 'suspended') {
    return null;
  }

  return {
    userId: user.id,
    workspaceId: membership.workspace_id,
  };
}
