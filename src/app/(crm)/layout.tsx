import { AppShell } from '@/components/AppShell';
import { SetupRequiredBanner } from '@/components/SetupRequiredBanner';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';

// Force dynamic rendering for authenticated CRM pages so fresh data always loads.
export const dynamic = 'force-dynamic';

export default async function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredBanner />;
  }

  const { workspace, userEmail } = await requireWorkspaceContext();

  return (
    <AppShell workspaceName={workspace.name} userEmail={userEmail}>
      {children}
    </AppShell>
  );
}
