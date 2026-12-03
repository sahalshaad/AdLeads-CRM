import {
  WorkspacesTableClient,
  type AdminWorkspaceRow,
} from '@/components/admin/WorkspacesTableClient';
import {
  listAllAuthUsers,
  requirePlatformAdmin,
} from '@/lib/supabase/admin-auth';

export default async function AdminWorkspacesPage() {
  const { adminClient } = await requirePlatformAdmin();

  // Note: Only select safe columns from meta_connections (NEVER encrypted_access_token)
  const [
    workspacesResult,
    membersResult,
    leadsResult,
    metaResult,
    allUsers,
  ] = await Promise.all([
    adminClient
      .from('workspaces')
      .select('id, name, status, created_at')
      .order('created_at', { ascending: false }),
    adminClient
      .from('workspace_members')
      .select('workspace_id, user_id, role'),
    adminClient.from('leads').select('workspace_id'),
    adminClient
      .from('meta_connections')
      .select('workspace_id, status'),
    listAllAuthUsers(adminClient),
  ]);

  const userEmailById = new Map<string, string>(
    allUsers.map((u) => [u.id, u.email ?? 'Unknown'])
  );

  const workspaces = workspacesResult.data ?? [];
  const members = membersResult.data ?? [];
  const leads = leadsResult.data ?? [];
  const metaConnections = metaResult.data ?? [];

  const rows: AdminWorkspaceRow[] = workspaces.map((ws) => {
    const wsMembers = members.filter((m) => m.workspace_id === ws.id);
    const ownerMember =
      wsMembers.find((m) => m.role === 'owner') ?? wsMembers[0];
    const ownerEmail = ownerMember
      ? (userEmailById.get(ownerMember.user_id) ?? 'Unknown')
      : 'No owner';

    const leadCount = leads.filter((l) => l.workspace_id === ws.id).length;
    const metaConnected = metaConnections.some(
      (c) => c.workspace_id === ws.id && c.status === 'connected'
    );

    return {
      id: ws.id,
      name: ws.name,
      ownerEmail,
      memberCount: wsMembers.length,
      leadCount,
      metaConnected,
      createdAt: ws.created_at,
      status: ws.status === 'suspended' ? 'suspended' : 'active',
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Workspaces
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {rows.length} total businesses. Click any row to inspect details or
          suspend/reactivate access.
        </p>
      </div>

      <WorkspacesTableClient workspaces={rows} />
    </div>
  );
}
