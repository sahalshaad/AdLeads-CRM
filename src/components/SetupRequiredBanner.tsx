import { Database, KeyRound, Terminal } from 'lucide-react';

// Shown when NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.
export function SetupRequiredBanner() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-stone-50">
      <div className="max-w-xl w-full rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20 mb-4">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Supabase Setup Required
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Connect your Supabase project to launch AdLeads CRM
        </h1>
        <p className="mt-2 text-sm text-stone-600 leading-relaxed">
          Your Next.js app is running, but your Supabase environment variables
          are not configured yet. Complete these quick steps to get started:
        </p>

        <ol className="mt-6 space-y-4 text-sm text-stone-700">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
              1
            </span>
            <div>
              <p className="font-medium text-stone-900">
                Run the SQL migration in Supabase
              </p>
              <p className="text-stone-600 mt-0.5">
                Open your Supabase Dashboard &rarr;{' '}
                <span className="font-medium">SQL Editor</span>, paste the
                contents of{' '}
                <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">
                  supabase/migrations/001_initial_schema.sql
                </code>
                , and click Run.
              </p>
            </div>
          </li>

          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
              2
            </span>
            <div>
              <p className="font-medium text-stone-900">
                Create your <code className="text-xs">.env.local</code> file
              </p>
              <p className="text-stone-600 mt-0.5">
                Copy <code className="text-xs">.env.example</code> to{' '}
                <code className="text-xs">.env.local</code> and add your Project
                URL and Anon Key from Supabase &rarr; Project Settings &rarr;
                API.
              </p>
              <pre className="mt-2 rounded-lg bg-stone-900 p-3 text-xs text-stone-100 overflow-x-auto">
                {`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key`}
              </pre>
            </div>
          </li>

          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
              3
            </span>
            <div className="flex items-start gap-2">
              <div>
                <p className="font-medium text-stone-900">
                  Restart the dev server
                </p>
                <p className="text-stone-600 mt-0.5 inline-flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  Run <code className="text-xs">npm run dev</code> and refresh
                  this page.
                </p>
              </div>
            </div>
          </li>
        </ol>

        <div className="mt-6 flex items-center gap-2 border-t border-stone-200 pt-4 text-xs text-stone-500">
          <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Multi-tenant RLS policies and automatic workspace creation are
            included in the migration.
          </span>
        </div>
      </div>
    </main>
  );
}
