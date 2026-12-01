import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { encryptToken } from '@/lib/crypto/tokens';
import { buildMetaOAuthUrl } from '@/lib/meta/client';
import { getMetaRedirectUri, isMetaConfigured } from '@/lib/meta/config';
import { getAuthenticatedWorkspace } from '@/lib/supabase/api-auth';

// Starts Facebook OAuth login for the current workspace.
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  const auth = await getAuthenticatedWorkspace();

  if (!auth) {
    return NextResponse.redirect(`${origin}/login`);
  }

  if (!isMetaConfigured()) {
    return NextResponse.redirect(`${origin}/settings?meta_error=missing_config`);
  }

  const state = randomBytes(24).toString('hex');
  const redirectUri = getMetaRedirectUri(origin);
  const oauthUrl = buildMetaOAuthUrl(state, redirectUri);

  // Store state + workspaceId in an encrypted httpOnly cookie to prevent CSRF
  const sealedState = encryptToken(
    JSON.stringify({ state, workspaceId: auth.workspaceId })
  );

  const response = NextResponse.redirect(oauthUrl);
  response.cookies.set('meta_oauth_state', sealedState, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 10, // 10 minutes
  });

  return response;
}
