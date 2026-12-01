import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { AddLeadForm } from '@/components/AddLeadForm';
import type { CustomField, Stage } from '@/types/database';

export default async function NewLeadPage() {
  const { workspace } = await requireWorkspaceContext();
  const supabase = await createClient();

  const [stagesResult, fieldsResult] = await Promise.all([
    supabase
      .from('stages')
      .select('*')
      .eq('workspace_id', workspace.id)
      .order('position', { ascending: true }),
    supabase
      .from('custom_fields')
      .select('*')
      .eq('workspace_id', workspace.id)
      .order('created_at', { ascending: true }),
  ]);

  const stages = (stagesResult.data ?? []) as Stage[];
  const customFields = (fieldsResult.data ?? []) as CustomField[];

  return (
    <AddLeadForm
      workspaceId={workspace.id}
      stages={stages}
      customFields={customFields}
    />
  );
}
