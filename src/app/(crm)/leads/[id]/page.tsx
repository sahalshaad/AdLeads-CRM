import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireWorkspaceContext } from '@/lib/supabase/workspace';
import { LeadDetailClient } from '@/components/LeadDetailClient';
import type { CustomField, Lead, LeadCustomValue, Stage } from '@/types/database';

interface LeadDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: LeadDetailPageProps) {
  const { id } = await params;
  const { workspace } = await requireWorkspaceContext();
  const supabase = await createClient();

  const [leadResult, stagesResult, fieldsResult, valuesResult] =
    await Promise.all([
      supabase
        .from('leads')
        .select('*')
        .eq('id', id)
        .eq('workspace_id', workspace.id)
        .maybeSingle(),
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
      supabase
        .from('lead_custom_values')
        .select('*')
        .eq('lead_id', id),
    ]);

  if (!leadResult.data) {
    notFound();
  }

  return (
    <LeadDetailClient
      lead={leadResult.data as Lead}
      stages={(stagesResult.data ?? []) as Stage[]}
      customFields={(fieldsResult.data ?? []) as CustomField[]}
      customValues={(valuesResult.data ?? []) as LeadCustomValue[]}
      defaultCountryCode={workspace.default_country_code}
    />
  );
}
