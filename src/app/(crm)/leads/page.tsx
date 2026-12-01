import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { LeadsTableClient } from '@/components/LeadsTableClient';
import type { Lead, Stage } from '@/types/database';

export default async function LeadsPage() {
  const { workspace } = await requireWorkspaceContext();
  const supabase = await createClient();

  // Fetch leads and stages for this workspace in parallel
  const [leadsResult, stagesResult] = await Promise.all([
    supabase
      .from('leads')
      .select('*')
      .eq('workspace_id', workspace.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('stages')
      .select('*')
      .eq('workspace_id', workspace.id)
      .order('position', { ascending: true }),
  ]);

  const leads = (leadsResult.data ?? []) as Lead[];
  const stages = (stagesResult.data ?? []) as Stage[];

  return (
    <LeadsTableClient
      leads={leads}
      stages={stages}
      defaultCountryCode={workspace.default_country_code}
    />
  );
}
