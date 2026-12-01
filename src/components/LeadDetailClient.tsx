'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, MessageCircle, Trash2 } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { createClient } from '@/lib/supabase/client';
import {
  LEAD_SOURCES,
  type CustomField,
  type Lead,
  type LeadCustomValue,
  type LeadSource,
  type Stage,
} from '@/types/database';
import { SourceBadge } from './SourceBadge';

interface LeadDetailClientProps {
  lead: Lead;
  stages: Stage[];
  customFields: CustomField[];
  customValues: LeadCustomValue[];
  defaultCountryCode: string;
}

export function LeadDetailClient({
  lead,
  stages,
  customFields,
  customValues,
  defaultCountryCode,
}: LeadDetailClientProps) {
  const router = useRouter();

  // Build initial map of custom_field_id -> value
  const initialCustomMap: Record<string, string> = {};
  customValues.forEach((item) => {
    initialCustomMap[item.custom_field_id] = item.value ?? '';
  });

  const [name, setName] = useState(lead.name);
  const [phone, setPhone] = useState(lead.phone ?? '');
  const [email, setEmail] = useState(lead.email ?? '');
  const [source, setSource] = useState<LeadSource>(lead.source);
  const [stageId, setStageId] = useState<string>(lead.stage_id ?? '');
  const [campaignName, setCampaignName] = useState(lead.campaign_name ?? '');
  const [adName, setAdName] = useState(lead.ad_name ?? '');
  const [notes, setNotes] = useState(lead.notes ?? '');
  const [fieldValues, setFieldValues] =
    useState<Record<string, string>>(initialCustomMap);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);
    setSaving(true);

    try {
      const supabase = createClient();

      // 1) Update main lead record
      const { error: updateError } = await supabase
        .from('leads')
        .update({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          source,
          stage_id: stageId || null,
          campaign_name: campaignName.trim() || null,
          ad_name: adName.trim() || null,
          notes: notes.trim() || null,
        })
        .eq('id', lead.id);

      if (updateError) {
        setError(updateError.message);
        setSaving(false);
        return;
      }

      // 2) Save custom field values (upsert non-empty, delete cleared ones)
      if (customFields.length > 0) {
        const toUpsert = customFields
          .filter((field) => (fieldValues[field.id] ?? '').trim() !== '')
          .map((field) => ({
            lead_id: lead.id,
            custom_field_id: field.id,
            value: fieldValues[field.id].trim(),
          }));

        const clearedIds = customFields
          .filter((field) => (fieldValues[field.id] ?? '').trim() === '')
          .map((field) => field.id);

        if (toUpsert.length > 0) {
          const { error: upsertError } = await supabase
            .from('lead_custom_values')
            .upsert(toUpsert, { onConflict: 'lead_id,custom_field_id' });

          if (upsertError) {
            setError(upsertError.message);
            setSaving(false);
            return;
          }
        }

        if (clearedIds.length > 0) {
          await supabase
            .from('lead_custom_values')
            .delete()
            .eq('lead_id', lead.id)
            .in('custom_field_id', clearedIds);
        }
      }

      setSaving(false);
      setSavedNotice(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lead.');
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);

    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from('leads')
      .delete()
      .eq('id', lead.id);

    if (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
      return;
    }

    router.push('/leads');
    router.refresh();
  }

  const createdDate = new Date(lead.created_at).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const whatsappUrl = buildWhatsAppUrl(phone, defaultCountryCode);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header & Back link */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/leads"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Leads
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              {name || lead.name}
            </h1>
            <SourceBadge source={source} />
          </div>
          <p className="mt-1 text-xs text-stone-500">Added {createdDate}</p>
        </div>

        {/* WhatsApp & Delete Lead Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message on WhatsApp
            </a>
          )}

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete Lead
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-medium text-rose-800">
                Delete permanently?
              </span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded px-2 py-1 text-xs font-medium text-stone-700 hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          Lead details saved.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Stage & Contact Details Card */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-stone-100 pb-5">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                Pipeline Stage & Details
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Update the lead&apos;s stage, contact info, or ad attribution.
              </p>
            </div>

            <div className="sm:w-56">
              <label
                htmlFor="detail-stage"
                className="block text-xs font-medium text-stone-600 mb-1"
              >
                Current Stage
              </label>
              <select
                id="detail-stage"
                value={stageId}
                onChange={(e) => setStageId(e.target.value)}
                className="w-full min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              >
                <option value="">Unassigned</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="detail-name"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="detail-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="detail-phone"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Phone
              </label>
              <input
                id="detail-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="detail-email"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Email
              </label>
              <input
                id="detail-email"
                type="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="detail-source"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Source Platform
              </label>
              <select
                id="detail-source"
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              >
                {LEAD_SOURCES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="detail-campaign"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Campaign Name
              </label>
              <input
                id="detail-campaign"
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="detail-ad"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Ad Name
              </label>
              <input
                id="detail-ad"
                type="text"
                value={adName}
                onChange={(e) => setAdName(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
          </div>

          {/* Custom Fields */}
          {customFields.length > 0 && (
            <fieldset className="border-t border-stone-200 pt-5">
              <legend className="text-sm font-medium text-stone-900 mb-3">
                Custom Fields
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {customFields.map((field) => (
                  <div key={field.id}>
                    <label
                      htmlFor={`detail-custom-${field.id}`}
                      className="block text-sm font-medium text-stone-700 mb-1.5"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`detail-custom-${field.id}`}
                      type={
                        field.type === 'number'
                          ? 'number'
                          : field.type === 'date'
                          ? 'date'
                          : 'text'
                      }
                      value={fieldValues[field.id] ?? ''}
                      onChange={(e) =>
                        setFieldValues((prev) => ({
                          ...prev,
                          [field.id]: e.target.value,
                        }))
                      }
                      className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          )}
        </section>

        {/* Notes Area Card */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
          <label
            htmlFor="detail-notes"
            className="block text-base font-semibold text-stone-900"
          >
            Notes
          </label>
          <p className="mt-0.5 text-xs text-stone-500 mb-3">
            Keep track of calls, WhatsApp chats, quotes, and next follow-up
            steps.
          </p>
          <textarea
            id="detail-notes"
            rows={5}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write notes about this lead..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-stone-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? 'Saving changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
