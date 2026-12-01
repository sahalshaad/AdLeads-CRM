import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { PipelineBoardClient } from '@/components/PipelineBoardClient';
import type { Lead, Stage } from '@/types/database';

export default async function PipelinePage() {
  const { workspace } = await requireWorkspaceContext();
  const supabase = await createClient();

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

  return (
    <PipelineBoardClient
      initialLeads={(leadsResult.data ?? []) as Lead[]}
      stages={(stagesResult.data ?? []) as Stage[]}
    />
  );
}
