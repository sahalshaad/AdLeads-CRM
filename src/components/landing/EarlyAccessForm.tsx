'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import {
  BUSINESS_TYPES,
  validateWaitlistInput,
  type WaitlistFieldErrors,
} from '@/lib/waitlist';

// Public Early Access / Waitlist form saved to Supabase `waitlist` table.
export function EarlyAccessForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [message, setMessage] = useState('');

  // Hidden honeypot field: real users never see or fill this
  const [website, setWebsite] = useState('');

  const [fieldErrors, setFieldErrors] = useState<WaitlistFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    // 1. Validate on the client first for instant feedback
    const check = validateWaitlistInput({
      name,
      email,
      phone,
      business_type: businessType,
      message,
    });

    if (!check.ok) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: check.values.name,
          email: check.values.email,
          phone: check.values.phone,
          business_type: check.values.business_type,
          message: check.values.message ?? '',
          website, // honeypot
        }),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: WaitlistFieldErrors;
      };

      if (!response.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setServerError(
          result.error ?? 'Could not submit your request. Please try again.'
        );
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setSubmitting(false);
    } catch {
      setServerError(
        'Network error while sending your request. Please try again.'
      );
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 sm:p-8 text-emerald-950"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="h-6 w-6 shrink-0 text-emerald-600 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-lg font-semibold text-emerald-950">
              You&apos;re on the early access list
            </h3>
            <p className="mt-1.5 text-sm text-emerald-900 leading-relaxed">
              Thanks, {name.trim()}. We&apos;ve saved your details and will reach
              out with early access updates and our special early-access offer.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setPhone('');
                setBusinessType('');
                setMessage('');
              }}
              className="mt-4 text-xs font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950 cursor-pointer"
            >
              Submit another response
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      {/* Hidden spam-guard honeypot field (invisible to real visitors and screen readers) */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="waitlist-website">Website</label>
        <input
          id="waitlist-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Name */}
        <div>
          <label
            htmlFor="waitlist-name"
            className="block text-sm font-medium text-stone-800 mb-1.5"
          >
            Your name <span aria-hidden="true">*</span>
          </label>
          <input
            id="waitlist-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? 'waitlist-name-error' : undefined
            }
            placeholder="e.g. Sara Ahmed"
            className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
          {fieldErrors.name && (
            <p
              id="waitlist-name-error"
              className="mt-1 text-xs text-rose-600"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="waitlist-email"
            className="block text-sm font-medium text-stone-800 mb-1.5"
          >
            Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id="waitlist-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? 'waitlist-email-error' : undefined
            }
            placeholder="you@business.com"
            className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
          {fieldErrors.email && (
            <p
              id="waitlist-email-error"
              className="mt-1 text-xs text-rose-600"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Phone or WhatsApp */}
        <div>
          <label
            htmlFor="waitlist-phone"
            className="block text-sm font-medium text-stone-800 mb-1.5"
          >
            Phone or WhatsApp number <span aria-hidden="true">*</span>
          </label>
          <input
            id="waitlist-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone ? 'waitlist-phone-error' : undefined
            }
            placeholder="+91 98765 43210"
            className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
          {fieldErrors.phone && (
            <p
              id="waitlist-phone-error"
              className="mt-1 text-xs text-rose-600"
            >
              {fieldErrors.phone}
            </p>
          )}
        </div>

        {/* Business Type */}
        <div>
          <label
            htmlFor="waitlist-business-type"
            className="block text-sm font-medium text-stone-800 mb-1.5"
          >
            Business type <span aria-hidden="true">*</span>
          </label>
          <select
            id="waitlist-business-type"
            name="business_type"
            required
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            aria-invalid={Boolean(fieldErrors.business_type)}
            aria-describedby={
              fieldErrors.business_type
                ? 'waitlist-business-type-error'
                : undefined
            }
            className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          >
            <option value="">Select your business type</option>
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {fieldErrors.business_type && (
            <p
              id="waitlist-business-type-error"
              className="mt-1 text-xs text-rose-600"
            >
              {fieldErrors.business_type}
            </p>
          )}
        </div>
      </div>

      {/* Optional Message */}
      <div>
        <label
          htmlFor="waitlist-message"
          className="block text-sm font-medium text-stone-800 mb-1.5"
        >
          Message <span className="text-xs font-normal text-stone-500">(optional)</span>
        </label>
        <textarea
          id="waitlist-message"
          name="message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={
            fieldErrors.message ? 'waitlist-message-error' : undefined
          }
          placeholder="Tell us which ad platforms you run (Meta, Snapchat, Google, TikTok) or what you need most."
          className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
        />
        {fieldErrors.message && (
          <p
            id="waitlist-message-error"
            className="mt-1 text-xs text-rose-600"
          >
            {fieldErrors.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {submitting ? 'Submitting...' : 'Join early access'}
      </button>
    </form>
  );
}
