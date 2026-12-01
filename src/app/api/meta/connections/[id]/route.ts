import { NextResponse } from 'next/server';
import { decryptToken } from '@/lib/crypto/tokens';
import { unsubscribePageFromLeadgen } from '@/lib/meta/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAuthenticatedWorkspace } from '@/lib/supabase/api-auth';

// DELETE /api/meta/connections/[id] -> unsubscribes the Page and deletes its stored token
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await getAuthenticatedWorkspace();

  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: connection } = await admin
    .from('meta_connections')
    .select('id, workspace_id, page_id, encrypted_access_token')
    .eq('id', id)
    .eq('workspace_id', auth.workspaceId)
    .maybeSingle();

  if (!connection) {
    return NextResponse.json(
      { error: 'Connected Page not found in your workspace.' },
      { status: 404 }
    );
  }

  // Best-effort unsubscribe on Meta's side (still delete locally if token was already revoked)
  try {
    const pageToken = decryptToken(connection.encrypted_access_token);
    await unsubscribePageFromLeadgen(connection.page_id, pageToken);
  } catch {
    // Ignore Graph API unsubscribe failure so user can always disconnect cleanly
  }

  const { error: deleteError } = await admin
    .from('meta_connections')
    .delete()
    .eq('id', connection.id)
    .eq('workspace_id', auth.workspaceId);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ disconnected: true });
}
