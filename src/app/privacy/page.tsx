import Link from 'next/link';
import { Layers } from 'lucide-react';
import { APP_NAME } from '@/lib/brand';

export default function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Last updated: December 1, 2026 (Placeholder — customize with your
            business details before Meta App Review)
          </p>
        </header>

        <section className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <h2 className="text-base font-semibold text-stone-900">
            1. Information We Collect
          </h2>
          <p>
            AdLeads CRM collects account information (such as your business name
            and email address) and lead information that you enter manually or
            authorize from connected ad platforms (such as Meta Lead Ads forms,
            including lead name, phone number, email address, campaign/ad
            metadata, and custom form answers).
          </p>
        </section>

        <section className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <h2 className="text-base font-semibold text-stone-900">
            2. How We Use Information
          </h2>
          <p>
            We use this data solely to display, organize, and manage leads
            inside your isolated business workspace. We never sell your data or
            share leads across different businesses.
          </p>
        </section>

        <section className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <h2 className="text-base font-semibold text-stone-900">
            3. Third-Party Platform Integrations
          </h2>
          <p>
            When you connect a Facebook Page, AdLeads CRM stores an encrypted
            Page access token strictly on our server to receive webhook
            notifications and retrieve Lead Ads submissions on your behalf. You
            can disconnect your Page at any time from Settings.
          </p>
        </section>

        <section className="space-y-3 text-sm text-stone-700 leading-relaxed">
          <h2 className="text-base font-semibold text-stone-900">
            4. Data Deletion &amp; Contact
          </h2>
          <p>
            To request deletion of your account or lead data, please follow the
            instructions on our{' '}
            <Link
              href="/data-deletion"
              className="font-medium text-stone-900 underline underline-offset-4"
            >
              Data Deletion page
            </Link>{' '}
            or email us at{' '}
            <span className="font-medium">support@yourdomain.com</span>.
          </p>
        </section>
      </article>
    </main>
  );
}
