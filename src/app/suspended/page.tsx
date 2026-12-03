import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Layers, ShieldAlert } from 'lucide-react';
import { SignOutButton } from '@/components/SignOutButton';
import { APP_NAME } from '@/lib/brand';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Shown when a logged-in user's workspace has status = 'suspended'.
export default async function SuspendedWorkspacePage() {
  if (!isSupabaseConfigured()) {
    redirect('/');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace:workspaces(name, status)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const rawWorkspace = membership?.workspace
    ? Array.isArray(membership.workspace)
      ? membership.workspace[0]
      : membership.workspace
    : null;

  // If the workspace is active again, send the user back to /leads
  if (rawWorkspace && rawWorkspace.status !== 'suspended') {
    redirect('/leads');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-white">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-stone-900">
            {APP_NAME}
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          Workspace suspended
        </div>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-stone-900">
          Account suspended, contact support
        </h1>

        <p className="mt-2 text-sm text-stone-600 leading-relaxed">
          {rawWorkspace?.name ? (
            <>
              Access to <strong>{rawWorkspace.name}</strong> is currently
              suspended. You cannot view or edit leads while the workspace is
              paused.
            </>
          ) : (
            <>
              Your workspace is currently suspended. You cannot view or edit
              leads while it is paused.
            </>
          )}
        </p>

        <p className="mt-3 text-sm text-stone-600 leading-relaxed">
          Please contact platform support if you believe this is a mistake or
          would like to reactivate your account.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-5">
          <SignOutButton />
          <Link
            href="/"
            className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
