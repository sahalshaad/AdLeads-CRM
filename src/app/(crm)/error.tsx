'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function CrmError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/signup');
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-stone-50">
      <div className="max-w-lg w-full rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-rose-600">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-stone-900">
            Workspace setup needed
          </h1>
        </div>

        <p className="text-sm text-stone-600 leading-relaxed">
          {error.message ||
            'We could not load a workspace for your account.'}
        </p>

        <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700 space-y-2">
          <p className="font-medium text-stone-900">How to fix this:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>
              Open <strong>Supabase Dashboard → SQL Editor</strong>, paste{' '}
              <code>supabase/migrations/001_initial_schema.sql</code>, and click{' '}
              <strong>Run</strong>.
            </li>
            <li>
              If you created this user <em>before</em> running the SQL script,
              log out below and sign up with a fresh account (or delete the old
              user in Supabase Authentication → Users).
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-10 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 cursor-pointer disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? 'Signing out...' : 'Log out & Sign up again'}
          </button>
        </div>
      </div>
    </main>
  );
}
