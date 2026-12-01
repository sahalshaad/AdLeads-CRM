'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Database, LogOut, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface WorkspaceSetupClientProps {
  reason: string;
  userEmail: string | null;
  migrationSql: string | null;
}

export function WorkspaceSetupClient({
  reason,
  userEmail,
  migrationSql,
}: WorkspaceSetupClientProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isMissingTables = reason === 'missing_tables';

  async function handleCopySql() {
    if (!migrationSql) return;
    await navigator.clipboard.writeText(migrationSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/signup');
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-stone-50">
      <div className="max-w-xl w-full rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <Database className="h-3.5 w-3.5" aria-hidden="true" />
          Supabase Database Setup Needed
        </div>

        <div>
          <h1 className="text-xl font-semibold tracking-tight text-stone-900">
            {isMissingTables
              ? 'Run the SQL migration in Supabase first'
              : 'Your user does not have a workspace yet'}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            {isMissingTables
              ? 'Your app is connected to Supabase, but the CRM tables (workspaces, leads, stages) have not been created in your database yet.'
              : `You are signed in${userEmail ? ` as ${userEmail}` : ''}, but this account was created before the workspace trigger ran.`}
          </p>
        </div>

        <ol className="space-y-3 text-sm text-stone-700 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <li>
            <strong>Step 1:</strong> Open your{' '}
            <strong>Supabase Dashboard → SQL Editor → New query</strong>.
          </li>
          <li>
            <strong>Step 2:</strong>{' '}
            {migrationSql ? (
              <>
                Click <strong>Copy SQL</strong> below, paste it into the editor,
                and click <strong>Run</strong>.
              </>
            ) : (
              <>
                Paste the contents of{' '}
                <code className="rounded bg-stone-200 px-1.5 py-0.5 text-xs">
                  supabase/migrations/001_initial_schema.sql
                </code>{' '}
                and click <strong>Run</strong>.
              </>
            )}
          </li>
          <li>
            <strong>Step 3:</strong> Click{' '}
            <strong>Log out &amp; Sign up again</strong> below to create your
            workspace and default stages automatically.
          </li>
        </ol>

        {migrationSql && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-900 px-4 py-3 text-stone-100">
            <div className="min-w-0">
              <p className="text-xs font-medium text-stone-200 truncate">
                supabase/migrations/001_initial_schema.sql
              </p>
              <p className="text-[11px] text-stone-400">
                Creates all 6 tables, RLS policies, and signup trigger
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy SQL
                </>
              )}
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              router.push('/leads');
              router.refresh();
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            I ran the SQL, continue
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
