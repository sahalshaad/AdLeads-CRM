import Link from 'next/link';
import { Layers } from 'lucide-react';
import { APP_NAME } from '@/lib/brand';

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6">
      <article className="max-w-2xl mx-auto rounded-2xl border border-stone-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold text-stone-900">
              {APP_NAME}
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
          >
            Back to home
          </Link>
        </div>

        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Data Deletion Instructions
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Placeholder — update contact email before submitting for Meta App
            Review.
          </p>
        </header>

        <section className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <p>
            AdLeads CRM respects your privacy. You can disconnect your Facebook
            Page or remove your data at any time using the steps below:
          </p>

          <ol className="list-decimal list-inside space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-4">
            <li>
              <strong>Disconnect your Facebook Page:</strong> Log in to AdLeads
              CRM, open <strong>Settings → Integrations</strong>, and click{' '}
              <strong>Disconnect</strong> next to any connected Page. This
              unsubscribes the Page webhook and permanently deletes the stored
              access token.
            </li>
            <li>
              <strong>Remove app access from Facebook:</strong> Go to your
              Facebook Account Settings →{' '}
              <strong>Security and Login → Business Integrations</strong>, find{' '}
              <strong>AdLeads CRM</strong>, and click <strong>Remove</strong>.
            </li>
            <li>
              <strong>Request full workspace &amp; lead deletion:</strong>{' '}
              Email <span className="font-medium">support@yourdomain.com</span>{' '}
              from your registered account email with the subject{' '}
              <em>&ldquo;Delete My AdLeads CRM Data&rdquo;</em>. We will delete
              your workspace, leads, and any associated records within 7
              business days.
            </li>
          </ol>
        </section>

        <p className="text-xs text-stone-500">
          See also our{' '}
          <Link
            href="/privacy"
            className="font-medium text-stone-700 underline underline-offset-4"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </article>
    </main>
  );
}
