'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Eye, EyeOff, Layers } from 'lucide-react';
import { APP_NAME } from '@/lib/brand';
import { createClient } from '@/lib/supabase/client';

export default function SignupPage() {
  const router = useRouter();
  const [workspaceName, setWorkspaceName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setConfirmationMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();

      // Pass workspace_name in user metadata so our SQL trigger creates the
      // workspace and default stages automatically on signup.
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            workspace_name: workspaceName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      // If email confirmation is turned off in Supabase, the user is signed in immediately.
      if (data.session) {
        router.push('/leads');
        router.refresh();
        return;
      }

      // If email confirmation is enabled in Supabase, show a friendly check-email message.
      setConfirmationMessage(
        'Account created! Please check your email inbox and click the confirmation link to enter your workspace.'
      );
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create account.'
      );
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-stone-50">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* Brand header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-white">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-900 leading-none">
              {APP_NAME}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Multi-workspace lead manager
            </p>
          </div>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-stone-900">
          Create your business account
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          We&apos;ll set up an isolated workspace and 5 default pipeline stages
          for you.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {confirmationMessage ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">Check your email</p>
                <p className="mt-1 text-emerald-700">{confirmationMessage}</p>
                <Link
                  href="/login"
                  className="mt-3 inline-block font-medium text-emerald-900 underline underline-offset-4"
                >
                  Back to log in
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="workspaceName"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Business / Workspace Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="workspaceName"
                name="workspaceName"
                type="text"
                required
                autoComplete="organization"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="e.g. Glow Dental Clinic"
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Email <span aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Password <span aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-describedby="password-help"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 pr-11 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-stone-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p id="password-help" className="mt-1 text-xs text-stone-500">
                Minimum 6 characters.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loading ? 'Creating workspace...' : 'Create account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-stone-900 underline underline-offset-4 hover:text-stone-700"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
