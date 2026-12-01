import { isMetaConfigured } from '@/lib/meta/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { SettingsClient } from '@/components/SettingsClient';
import type {
  CustomField,
  MetaConnectionPublic,
  Stage,
} from '@/types/database';

interface SettingsPageProps {
  searchParams: Promise<{
    meta_select_pages?: string;
    meta_error?: string;
  }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const { workspace, role } = await requireWorkspaceContext();
  const params = await searchParams;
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

  // Fetch Meta connections strictly on the server via admin client (never expose tokens!)
  let metaConnections: MetaConnectionPublic[] = [];
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from('meta_connections')
        .select(
          'id, workspace_id, page_id, page_name, status, last_lead_at, created_at'
        )
        .eq('workspace_id', workspace.id)
        .order('created_at', { ascending: false });

      metaConnections = (data ?? []) as MetaConnectionPublic[];
    } catch {
      // Gracefully handle if 002_meta_and_whatsapp.sql has not been run yet
      metaConnections = [];
    }
  }

  return (
    <SettingsClient
      workspace={workspace}
      role={role}
      initialStages={(stagesResult.data ?? []) as Stage[]}
      initialCustomFields={(fieldsResult.data ?? []) as CustomField[]}
      initialMetaConnections={metaConnections}
      metaConfigured={isMetaConfigured()}
      metaSelectPages={params.meta_select_pages === '1'}
      initialMetaError={params.meta_error ?? null}
    />
  );
}
