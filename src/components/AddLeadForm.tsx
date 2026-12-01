'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  LEAD_SOURCES,
  type CustomField,
  type LeadSource,
  type Stage,
} from '@/types/database';

interface AddLeadFormProps {
  workspaceId: string;
  stages: Stage[];
  customFields: CustomField[];
}

export function AddLeadForm({
  workspaceId,
  stages,
  customFields,
}: AddLeadFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState<LeadSource>('manual');
  const [stageId, setStageId] = useState<string>(stages[0]?.id ?? '');
  const [campaignName, setCampaignName] = useState('');
  const [adName, setAdName] = useState('');
  const [notes, setNotes] = useState('');
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = createClient();

      // 1) Insert the new lead row scoped to the current workspace
      const { data: newLead, error: insertError } = await supabase
        .from('leads')
        .insert({
          workspace_id: workspaceId,
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          source,
          stage_id: stageId || null,
          campaign_name: campaignName.trim() || null,
          ad_name: adName.trim() || null,
          notes: notes.trim() || null,
        })
        .select('id')
        .single();

      if (insertError || !newLead) {
        setError(insertError?.message ?? 'Could not save lead.');
        setSaving(false);
        return;
      }

      // 2) Save any filled-in custom field values
      const customRows = customFields
        .filter((field) => (customValues[field.id] ?? '').trim() !== '')
        .map((field) => ({
          lead_id: newLead.id,
          custom_field_id: field.id,
          value: customValues[field.id].trim(),
        }));

      if (customRows.length > 0) {
        const { error: customError } = await supabase
          .from('lead_custom_values')
          .insert(customRows);

        if (customError) {
          setError(customError.message);
          setSaving(false);
          return;
        }
      }

      router.push('/leads');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          href="/leads"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Leads
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-stone-900">
          Add a new lead
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Enter lead details manually. Ad platform attribution fields are ready
          for future Meta and Snapchat integrations.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aisha Rahman"
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 234 5678"
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aisha@example.com"
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="source"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Source
            </label>
            <select
              id="source"
              name="source"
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
              htmlFor="stage"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Initial Stage
            </label>
            <select
              id="stage"
              name="stage"
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            >
              {stages.length === 0 && <option value="">Unassigned</option>}
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="campaignName"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Campaign Name
            </label>
            <input
              id="campaignName"
              name="campaignName"
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="e.g. Summer Smile Offer"
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="adName"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Ad Name
            </label>
            <input
              id="adName"
              name="adName"
              type="text"
              value={adName}
              onChange={(e) => setAdName(e.target.value)}
              placeholder="e.g. Video Reel #3"
              className="w-full min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>
        </div>

        {/* Workspace Custom Fields (if configured in Settings) */}
        {customFields.length > 0 && (
          <fieldset className="border-t border-stone-200 pt-5">
            <legend className="text-sm font-medium text-stone-900 mb-3">
              Custom Fields
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {customFields.map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={`custom-${field.id}`}
                    className="block text-sm font-medium text-stone-700 mb-1.5"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`custom-${field.id}`}
                    type={
                      field.type === 'number'
                        ? 'number'
                        : field.type === 'date'
                        ? 'date'
                        : 'text'
                    }
                    value={customValues[field.id] ?? ''}
                    onChange={(e) =>
                      setCustomValues((prev) => ({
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

        <div>
          <label
            htmlFor="notes"
            className="block text-sm font-medium text-stone-700 mb-1.5"
          >
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Call summary, budget, preferred time to reach out..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end border-t border-stone-100 pt-4">
          <Link
            href="/leads"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? 'Saving lead...' : 'Save Lead'}
          </button>
        </div>
      </form>
    </div>
  );
}
