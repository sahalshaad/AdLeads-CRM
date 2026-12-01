import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { decryptToken, encryptToken } from '@/lib/crypto/tokens';
import {
  fetchUserManagedPages,
  subscribePageToLeadgen,
} from '@/lib/meta/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAuthenticatedWorkspace } from '@/lib/supabase/api-auth';

async function readUserOAuthSession(expectedWorkspaceId: string) {
  const cookieStore = await cookies();
  const sealed = cookieStore.get('meta_oauth_session')?.value;
  if (!sealed) return null;

  try {
    const parsed = JSON.parse(decryptToken(sealed)) as {
      userAccessToken: string;
      workspaceId: string;
    };
    if (parsed.workspaceId !== expectedWorkspaceId) return null;
    return parsed.userAccessToken;
  } catch {
    return null;
  }
}

// GET /api/meta/pages -> returns Facebook Pages the user manages (without tokens!)
export async function GET() {
  const auth = await getAuthenticatedWorkspace();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userToken = await readUserOAuthSession(auth.workspaceId);
  if (!userToken) {
    return NextResponse.json(
      { error: 'Facebook login session expired. Please click Connect Facebook again.' },
      { status: 400 }
    );
  }

  try {
    const pages = await fetchUserManagedPages(userToken);
    // Only send id and name to the browser — never expose access tokens!
    return NextResponse.json({
      pages: pages.map((page) => ({ id: page.id, name: page.name })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Could not fetch Facebook Pages.',
      },
      { status: 500 }
    );
  }
}

// POST /api/meta/pages -> subscribes selected Pages to leadgen & saves encrypted tokens
export async function POST(request: Request) {
  const auth = await getAuthenticatedWorkspace();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userToken = await readUserOAuthSession(auth.workspaceId);
  if (!userToken) {
    return NextResponse.json(
      { error: 'Facebook login session expired. Please click Connect Facebook again.' },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json()) as { pageIds?: string[] };
    const selectedIds = new Set(body.pageIds ?? []);

    if (selectedIds.size === 0) {
      return NextResponse.json(
        { error: 'Please select at least one Facebook Page.' },
        { status: 400 }
      );
    }

    const managedPages = await fetchUserManagedPages(userToken);
    const chosenPages = managedPages.filter((page) => selectedIds.has(page.id));

    if (chosenPages.length === 0) {
      return NextResponse.json(
        { error: 'Selected Pages were not found on your Facebook account.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const savedConnections = [];

    for (const page of chosenPages) {
      // 1) Subscribe the Page to our app's "leadgen" webhook field
      await subscribePageToLeadgen(page.id, page.access_token);

      // 2) Encrypt the Page access token before storing it in Postgres
      const encryptedToken = encryptToken(page.access_token);

      const { data, error } = await admin
        .from('meta_connections')
        .upsert(
          {
            workspace_id: auth.workspaceId,
            page_id: page.id,
            page_name: page.name,
            encrypted_access_token: encryptedToken,
            status: 'connected',
          },
          { onConflict: 'workspace_id,page_id' }
        )
        .select('id, workspace_id, page_id, page_name, status, last_lead_at, created_at')
        .single();

      if (error) {
        throw new Error(error.message);
      }

      savedConnections.push(data);
    }

    const response = NextResponse.json({ connections: savedConnections });
    response.cookies.delete('meta_oauth_session');
    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Could not connect the selected Facebook Pages.',
      },
      { status: 500 }
    );
  }
}
