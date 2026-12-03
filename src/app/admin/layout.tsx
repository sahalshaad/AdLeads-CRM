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

  return <AdminShell adminEmail={admin.userEmail}>{children}</AdminShell>;
}
