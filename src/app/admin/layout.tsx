import { AdminShell } from '@/components/admin/AdminShell';
import { requirePlatformAdmin } from '@/lib/supabase/admin-auth';

// Every /admin page is rendered dynamically on the server and protected.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Non-admins and signed-out users immediately receive a 404 page here.
  const admin = await requirePlatformAdmin();

  // Check if this admin also belongs to a CRM workspace (hide "Back to CRM app" if not)
  const { data: membership } = await admin.adminClient
    .from('workspace_members')
    .select('id')
    .eq('user_id', admin.userId)
    .limit(1)
    .maybeSingle();

  return (
    <AdminShell adminEmail={admin.userEmail} hasWorkspace={Boolean(membership)}>
      {children}
    </AdminShell>
  );
}
