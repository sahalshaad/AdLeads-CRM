import { NextResponse } from 'next/server';
import { syncRecentLeadsForConnection } from '@/lib/meta/sync';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAuthenticatedWorkspace } from '@/lib/supabase/api-auth';

// POST /api/meta/connections/[id]/sync -> manually pulls recent leads from Meta forms
export async function POST(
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
    .select('id, workspace_id')
    .eq('id', id)
    .eq('workspace_id', auth.workspaceId)
    .maybeSingle();

  if (!connection) {
    return NextResponse.json(
      { error: 'Connected Page not found in your workspace.' },
      { status: 404 }
    );
  }

  try {
    const summary = await syncRecentLeadsForConnection(connection.id);
    return NextResponse.json(summary);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Failed to sync recent leads.',
      },
      { status: 500 }
    );
  }
}
