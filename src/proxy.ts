import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

// Guest-only auth pages (logged-in users are redirected to /leads)
const GUEST_ONLY_ROUTES = ['/login', '/signup', '/forgot-password'];

// Routes accessible regardless of auth state (callbacks, password reset, Meta webhook, waitlist API, legal pages, suspended screen)
const ALWAYS_ALLOWED_ROUTES = [
  '/auth/callback',
  '/reset-password',
  '/workspace-setup',
  '/suspended',
  '/privacy',
  '/data-deletion',
  '/api/meta/webhook',
  '/api/waitlist',
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // If Supabase env vars are not set yet, let the app render the helpful setup screen
  if (!isSupabaseConfigured()) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // If Supabase redirects back to "/" with ?code=... (fallback when Redirect URL isn't configured),
  // forward to /auth/callback so the session exchange still works.
  if (pathname === '/' && request.nextUrl.searchParams.has('code')) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = '/auth/callback';
    return NextResponse.redirect(callbackUrl);
  }

  // Refresh the auth session cookie if needed
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLandingPage = pathname === '/';
  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/');
  const isGuestOnlyRoute = GUEST_ONLY_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAlwaysAllowed = ALWAYS_ALLOWED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Not logged in and trying to open a CRM page -> send to /login
  // (The landing page "/" stays public, and "/admin" handles its own 404 guard on the server.)
  if (
    !user &&
    !isLandingPage &&
    !isAdminRoute &&
    !isGuestOnlyRoute &&
    !isAlwaysAllowed
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    return NextResponse.redirect(loginUrl);
  }

  // Already logged in and visiting "/", /login, /signup, or /forgot-password -> send to /leads
  if (user && (isLandingPage || isGuestOnlyRoute)) {
    const leadsUrl = request.nextUrl.clone();
    leadsUrl.pathname = '/leads';
    return NextResponse.redirect(leadsUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Run on all routes except static assets and images.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
