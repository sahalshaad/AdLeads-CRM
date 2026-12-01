import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { SettingsClient } from '@/components/SettingsClient';
import type { CustomField, Stage } from '@/types/database';

export default async function SettingsPage() {
  const { workspace, role } = await requireWorkspaceContext();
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

  return (
    <SettingsClient
      workspace={workspace}
      role={role}
      initialStages={(stagesResult.data ?? []) as Stage[]}
      initialCustomFields={(fieldsResult.data ?? []) as CustomField[]}
    />
  );
}
