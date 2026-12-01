import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { decryptToken, encryptToken } from '@/lib/crypto/tokens';
import { exchangeCodeForLongLivedUserToken } from '@/lib/meta/client';
import { getMetaRedirectUri } from '@/lib/meta/config';
import { getAuthenticatedWorkspace } from '@/lib/supabase/api-auth';

// Handles Facebook OAuth callback, exchanges code for a long-lived user token,
// and stores it in an encrypted httpOnly cookie before showing the Page picker.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const appBase = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || origin;

  const oauthError = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');
  if (oauthError) {
    const msg = encodeURIComponent(errorDescription || oauthError);
    return NextResponse.redirect(`${appBase}/settings?meta_error=${msg}`);
  }

  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');

  if (!code || !returnedState) {
    return NextResponse.redirect(
      `${appBase}/settings?meta_error=Missing+OAuth+code+or+state`
    );
  }

  const auth = await getAuthenticatedWorkspace();
  if (!auth) {
    return NextResponse.redirect(`${appBase}/login`);
  }

  const cookieStore = await cookies();
  const sealedState = cookieStore.get('meta_oauth_state')?.value;
  if (!sealedState) {
    return NextResponse.redirect(
      `${appBase}/settings?meta_error=OAuth+session+expired.+Please+try+again.`
    );
  }

  try {
    const parsedState = JSON.parse(decryptToken(sealedState)) as {
      state: string;
      workspaceId: string;
    };

    if (
      parsedState.state !== returnedState ||
      parsedState.workspaceId !== auth.workspaceId
    ) {
      return NextResponse.redirect(
        `${appBase}/settings?meta_error=Invalid+OAuth+state`
      );
    }

    const redirectUri = getMetaRedirectUri(origin);
    const userAccessToken = await exchangeCodeForLongLivedUserToken(
      code,
      redirectUri
    );

    const sealedSession = encryptToken(
      JSON.stringify({
        userAccessToken,
        workspaceId: auth.workspaceId,
      })
    );

    const response = NextResponse.redirect(
      `${appBase}/settings?meta_select_pages=1`
    );
    response.cookies.delete('meta_oauth_state');
    response.cookies.set('meta_oauth_session', sealedSession, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 10, // 10 minutes
    });

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Meta authentication failed.';
    return NextResponse.redirect(
      `${appBase}/settings?meta_error=${encodeURIComponent(message)}`
    );
  }
}
