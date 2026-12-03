import {
  UsersTableClient,
  type AdminUserRow,
} from '@/components/admin/UsersTableClient';
import {
  listAllAuthUsers,
  requirePlatformAdmin,
} from '@/lib/supabase/admin-auth';

export default async function AdminUsersPage() {
  const { adminClient } = await requirePlatformAdmin();

  const [allUsers, membersResult, workspacesResult, platformAdminsResult] =
    await Promise.all([
      listAllAuthUsers(adminClient),
      adminClient
        .from('workspace_members')
        .select('user_id, workspace_id, role, created_at')
        .order('created_at', { ascending: true }),
      adminClient.from('workspaces').select('id, name'),
      adminClient.from('platform_admins').select('user_id'),
    ]);

  const workspaceNameById = new Map<string, string>(
    (workspacesResult.data ?? []).map((w) => [w.id, w.name])
  );

  const platformAdminIds = new Set(
    (platformAdminsResult.data ?? []).map((row) => row.user_id)
  );

  // Pick the primary (earliest) workspace membership per user
  const membershipByUserId = new Map<
    string,
    { workspace_id: string; role: string }
  >();
  for (const m of membersResult.data ?? []) {
    if (!membershipByUserId.has(m.user_id)) {
      membershipByUserId.set(m.user_id, {
        workspace_id: m.workspace_id,
        role: m.role,
      });
    }
  }

  const rows: AdminUserRow[] = [...allUsers]
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
    .map((user) => {
      const membership = membershipByUserId.get(user.id);
      return {
        id: user.id,
        email: user.email ?? 'No email',
        workspaceId: membership?.workspace_id ?? null,
        workspaceName: membership
          ? (workspaceNameById.get(membership.workspace_id) ?? 'Unknown')
          : null,
        role: membership?.role ?? null,
        isPlatformAdmin: platformAdminIds.has(user.id),
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
      };
    });

  const customerCount = rows.filter((r) => !r.isPlatformAdmin).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Users
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {customerCount} customer account{customerCount === 1 ? '' : 's'} across
          the platform.
        </p>
      </div>

      <UsersTableClient users={rows} />
    </div>
  );
}
