import { createAdminClient } from '@/lib/supabase/admin';
import { decryptToken } from '@/lib/crypto/tokens';
import {
  fetchFormRecentLeads,
  fetchPageLeadForms,
  type MetaGraphLead,
} from './client';
import { mapMetaLeadToNormalized } from './mapper';

// =============================================================================
// Meta Lead Persistence & Sync Service
// =============================================================================
// Used by BOTH the real-time webhook (/api/meta/webhook) and the manual
// "Sync recent leads" button in Settings.

export interface SaveMetaLeadResult {
  status: 'inserted' | 'duplicate';
  leadId?: string;
}

export async function saveMetaLeadToWorkspace(params: {
  workspaceId: string;
  pageId: string;
  connectionId?: string;
  metaLead: MetaGraphLead;
  fallbackFormId?: string | null;
}): Promise<SaveMetaLeadResult> {
  const { workspaceId, pageId, connectionId, metaLead, fallbackFormId } = params;
  const admin = createAdminClient();

  // 0) Do not import leads if the workspace is suspended
  const { data: workspaceRow } = await admin
    .from('workspaces')
    .select('status')
    .eq('id', workspaceId)
    .maybeSingle();

  if (workspaceRow?.status === 'suspended') {
    throw new Error('Workspace is suspended; lead import skipped.');
  }

  // 1) Check if this Meta leadgen_id was already imported (deduplication)
  const { data: existing } = await admin
    .from('leads')
    .select('id')
    .eq('meta_leadgen_id', metaLead.id)
    .maybeSingle();

  if (existing) {
    return { status: 'duplicate', leadId: existing.id };
  }

  // 2) Find the workspace's default first stage (lowest position)
  const { data: firstStage } = await admin
    .from('stages')
    .select('id')
    .eq('workspace_id', workspaceId)
    .order('position', { ascending: true })
    .limit(1)
    .maybeSingle();

  // 3) Normalize Meta fields into a CRM lead row
  const normalized = mapMetaLeadToNormalized(metaLead, pageId, fallbackFormId);

  const { data: inserted, error: insertError } = await admin
    .from('leads')
    .insert({
      workspace_id: workspaceId,
      name: normalized.name,
      phone: normalized.phone,
      email: normalized.email,
      source: normalized.source,
      campaign_name: normalized.campaign_name,
      ad_name: normalized.ad_name,
      stage_id: firstStage?.id ?? null,
      notes: normalized.notes,
      meta_leadgen_id: normalized.external_lead_id,
      meta_form_id: normalized.external_form_id,
      meta_page_id: normalized.external_account_id,
    })
    .select('id')
    .single();

  // Handle race conditions where two webhook deliveries arrive at the same millisecond
  if (insertError) {
    if (insertError.code === '23505') {
      return { status: 'duplicate' };
    }
    throw new Error(insertError.message);
  }

  // 4) Update last_lead_at on the connected Page row
  if (connectionId) {
    await admin
      .from('meta_connections')
      .update({
        last_lead_at: new Date().toISOString(),
        status: 'connected',
      })
      .eq('id', connectionId);
  }

  return { status: 'inserted', leadId: inserted.id };
}

// Pulls recent leads from all Lead Ads forms on a connected Facebook Page
export async function syncRecentLeadsForConnection(connectionId: string): Promise<{
  formsChecked: number;
  importedCount: number;
  skippedDuplicates: number;
}> {
  const admin = createAdminClient();

  const { data: connection, error } = await admin
    .from('meta_connections')
    .select('*')
    .eq('id', connectionId)
    .single();

  if (error || !connection) {
    throw new Error('Connected Facebook Page not found.');
  }

  const pageAccessToken = decryptToken(connection.encrypted_access_token);
  const forms = await fetchPageLeadForms(connection.page_id, pageAccessToken);

  let importedCount = 0;
  let skippedDuplicates = 0;

  for (const form of forms) {
    const formLeads = await fetchFormRecentLeads(form.id, pageAccessToken, 25);

    for (const metaLead of formLeads) {
      const result = await saveMetaLeadToWorkspace({
        workspaceId: connection.workspace_id,
        pageId: connection.page_id,
        connectionId: connection.id,
        metaLead,
        fallbackFormId: form.id,
      });

      if (result.status === 'inserted') {
        importedCount += 1;
      } else {
        skippedDuplicates += 1;
      }
    }
  }

  return {
    formsChecked: forms.length,
    importedCount,
    skippedDuplicates,
  };
}
