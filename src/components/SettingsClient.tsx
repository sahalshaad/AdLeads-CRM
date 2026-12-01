'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { sanitizeCountryCode } from '@/lib/whatsapp';
import { MetaIntegrationsSection } from './MetaIntegrationsSection';
import {
  STAGE_COLORS,
  type CustomField,
  type CustomFieldType,
  type MetaConnectionPublic,
  type Stage,
  type Workspace,
  type WorkspaceRole,
} from '@/types/database';

interface SettingsClientProps {
  workspace: Workspace;
  role: WorkspaceRole;
  initialStages: Stage[];
  initialCustomFields: CustomField[];
  initialMetaConnections: MetaConnectionPublic[];
  metaConfigured: boolean;
  metaSelectPages: boolean;
  initialMetaError: string | null;
}

export function SettingsClient({
  workspace,
  role,
  initialStages,
  initialCustomFields,
  initialMetaConnections,
  metaConfigured,
  metaSelectPages,
  initialMetaError,
}: SettingsClientProps) {
  const router = useRouter();

  // Workspace name & WhatsApp default country code state
  const [workspaceName, setWorkspaceName] = useState(workspace.name);
  const [defaultCountryCode, setDefaultCountryCode] = useState(
    workspace.default_country_code ?? '91'
  );
  const [savingWorkspace, setSavingWorkspace] = useState(false);

  // Pipeline stages state
  const [stages, setStages] = useState<Stage[]>(initialStages);
  const [newStageName, setNewStageName] = useState('');
  const [newStageColor, setNewStageColor] = useState(STAGE_COLORS[0].hex);
  const [addingStage, setAddingStage] = useState(false);

  // Custom fields state
  const [customFields, setCustomFields] =
    useState<CustomField[]>(initialCustomFields);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomFieldType>('text');
  const [addingField, setAddingField] = useState(false);

  // Feedback state
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function showStatus(message: string) {
    setError(null);
    setStatusMessage(message);
  }

  async function handleSaveWorkspaceName(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!workspaceName.trim()) return;

    const cleanCountryCode = sanitizeCountryCode(defaultCountryCode);

    setSavingWorkspace(true);
    setError(null);
    setStatusMessage(null);

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('workspaces')
      .update({
        name: workspaceName.trim(),
        default_country_code: cleanCountryCode,
      })
      .eq('id', workspace.id);

    setSavingWorkspace(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setDefaultCountryCode(cleanCountryCode);
    showStatus('Workspace settings updated.');
    router.refresh();
  }

  async function handleUpdateStage(stageId: string, name: string, color: string) {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Stage name cannot be empty.');
      return;
    }

    setError(null);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('stages')
      .update({ name: trimmed, color })
      .eq('id', stageId);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setStages((prev) =>
      prev.map((s) => (s.id === stageId ? { ...s, name: trimmed, color } : s))
    );
    showStatus(`Saved stage "${trimmed}".`);
    router.refresh();
  }

  async function handleMoveStage(index: number, direction: 'up' | 'down') {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stages.length) return;

    const updated = [...stages];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    // Re-number positions 0, 1, 2, ...
    const reordered = updated.map((stage, idx) => ({
      ...stage,
      position: idx,
    }));

    setStages(reordered);
    setError(null);

    const supabase = createClient();
    // Save updated positions for all stages cleanly
    const results = await Promise.all(
      reordered.map((stage) =>
        supabase
          .from('stages')
          .update({ position: stage.position })
          .eq('id', stage.id)
      )
    );

    const failed = results.find((r) => r.error);
    if (failed?.error) {
      setError(failed.error.message);
      return;
    }

    showStatus('Stage order updated.');
    router.refresh();
  }

  async function handleDeleteStage(stageId: string, stageName: string) {
    if (stages.length <= 1) {
      setError('You must keep at least one stage in your pipeline.');
      return;
    }

    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from('stages')
      .delete()
      .eq('id', stageId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    const remaining = stages
      .filter((s) => s.id !== stageId)
      .map((s, idx) => ({ ...s, position: idx }));
    setStages(remaining);

    showStatus(
      `Removed stage "${stageName}". Any leads in that stage are now unassigned.`
    );
    router.refresh();
  }

  async function handleAddStage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newStageName.trim();
    if (!trimmed) return;

    setAddingStage(true);
    setError(null);

    const nextPosition =
      stages.length > 0
        ? Math.max(...stages.map((s) => s.position)) + 1
        : 0;

    const supabase = createClient();
    const { data: created, error: insertError } = await supabase
      .from('stages')
      .insert({
        workspace_id: workspace.id,
        name: trimmed,
        position: nextPosition,
        color: newStageColor,
      })
      .select('*')
      .single();

    setAddingStage(false);

    if (insertError || !created) {
      setError(insertError?.message ?? 'Could not add stage.');
      return;
    }

    setStages((prev) => [...prev, created as Stage]);
    setNewStageName('');
    showStatus(`Added stage "${trimmed}".`);
    router.refresh();
  }

  async function handleAddCustomField(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newFieldLabel.trim();
    if (!trimmed) return;

    setAddingField(true);
    setError(null);

    const supabase = createClient();
    const { data: created, error: insertError } = await supabase
      .from('custom_fields')
      .insert({
        workspace_id: workspace.id,
        label: trimmed,
        type: newFieldType,
      })
      .select('*')
      .single();

    setAddingField(false);

    if (insertError || !created) {
      setError(insertError?.message ?? 'Could not add custom field.');
      return;
    }

    setCustomFields((prev) => [...prev, created as CustomField]);
    setNewFieldLabel('');
    setNewFieldType('text');
    showStatus(`Added custom field "${trimmed}".`);
    router.refresh();
  }

  async function handleDeleteCustomField(fieldId: string, label: string) {
    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from('custom_fields')
      .delete()
      .eq('id', fieldId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setCustomFields((prev) => prev.filter((f) => f.id !== fieldId));
    showStatus(`Removed custom field "${label}".`);
    router.refresh();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Customize your workspace, pipeline stages, and extra lead fields.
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

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          {statusMessage}
        </div>
      )}

      {/* 1. Workspace Name & WhatsApp Default Country Code */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
        <h2 className="text-base font-semibold text-stone-900">
          Business Workspace
        </h2>
        <p className="mt-0.5 text-xs text-stone-500">
          Every business account is isolated in its own workspace.
        </p>

        <form
          onSubmit={handleSaveWorkspaceName}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-6">
            <label
              htmlFor="workspace-name"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Workspace Name
            </label>
            <input
              id="workspace-name"
              type="text"
              required
              disabled={role !== 'owner'}
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 disabled:bg-stone-100 disabled:text-stone-500 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="default-country-code"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              WhatsApp Code
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-500"
                aria-hidden="true"
              >
                +
              </span>
              <input
                id="default-country-code"
                type="text"
                inputMode="numeric"
                required
                disabled={role !== 'owner'}
                value={defaultCountryCode}
                onChange={(e) =>
                  setDefaultCountryCode(e.target.value.replace(/\D/g, ''))
                }
                placeholder="91"
                className="w-full min-h-10 rounded-lg border border-stone-300 bg-white pl-7 pr-3 py-2 text-stone-900 disabled:bg-stone-100 disabled:text-stone-500 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
          </div>

          {role === 'owner' && (
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={savingWorkspace}
                className="w-full inline-flex min-h-10 items-center justify-center rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
              >
                {savingWorkspace ? 'Saving...' : 'Save'}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* 2. Meta Lead Ads Integration */}
      <MetaIntegrationsSection
        initialConnections={initialMetaConnections}
        metaConfigured={metaConfigured}
        selectPagesMode={metaSelectPages}
        initialMetaError={initialMetaError}
      />

      {/* 2. Pipeline Stages */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Pipeline Stages
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Rename, recolor, reorder, add, or remove stages shown on your Leads
            table and Pipeline board.
          </p>
        </div>

        {/* Existing Stages List */}
        <ul className="space-y-2.5">
          {stages.map((stage, index) => (
            <StageRow
              key={stage.id}
              stage={stage}
              isFirst={index === 0}
              isLast={index === stages.length - 1}
              onSave={(name, color) => handleUpdateStage(stage.id, name, color)}
              onMoveUp={() => handleMoveStage(index, 'up')}
              onMoveDown={() => handleMoveStage(index, 'down')}
              onDelete={() => handleDeleteStage(stage.id, stage.name)}
            />
          ))}
        </ul>

        {/* Add Stage Form */}
        <form
          onSubmit={handleAddStage}
          className="border-t border-stone-100 pt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="new-stage-name"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              New Stage Name
            </label>
            <input
              id="new-stage-name"
              type="text"
              required
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="e.g. Proposal Sent"
              className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="sm:w-36">
            <label
              htmlFor="new-stage-color"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Color
            </label>
            <select
              id="new-stage-color"
              value={newStageColor}
              onChange={(e) => setNewStageColor(e.target.value)}
              className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            >
              {STAGE_COLORS.map((color) => (
                <option key={color.hex} value={color.hex}>
                  {color.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={addingStage}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {addingStage ? 'Adding...' : 'Add Stage'}
          </button>
        </form>
      </section>

      {/* 3. Custom Fields */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Custom Lead Fields
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Add extra fields specific to your industry (for example: Budget,
            City, Treatment Type, or Appointment Date).
          </p>
        </div>

        {customFields.length === 0 ? (
          <p className="rounded-lg border border-dashed border-stone-200 bg-stone-50 px-4 py-5 text-center text-sm text-stone-500">
            No custom fields added yet. Add one below!
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200">
            {customFields.map((field) => (
              <li
                key={field.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-medium text-sm text-stone-900 truncate">
                    {field.label}
                  </span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600 capitalize">
                    {field.type}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleDeleteCustomField(field.id, field.label)
                  }
                  aria-label={`Remove ${field.label}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          onSubmit={handleAddCustomField}
          className="border-t border-stone-100 pt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="new-field-label"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Field Label
            </label>
            <input
              id="new-field-label"
              type="text"
              required
              value={newFieldLabel}
              onChange={(e) => setNewFieldLabel(e.target.value)}
              placeholder="e.g. Monthly Budget"
              className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="sm:w-36">
            <label
              htmlFor="new-field-type"
              className="block text-sm font-medium text-stone-700 mb-1.5"
            >
              Field Type
            </label>
            <select
              id="new-field-type"
              value={newFieldType}
              onChange={(e) =>
                setNewFieldType(e.target.value as CustomFieldType)
              }
              className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
              <option value="date">Date</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={addingField}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {addingField ? 'Adding...' : 'Add Field'}
          </button>
        </form>
      </section>
    </div>
  );
}

// Single editable row for a pipeline stage
function StageRow({
  stage,
  isFirst,
  isLast,
  onSave,
  onMoveUp,
  onMoveDown,
  onDelete,
}: {
  stage: Stage;
  isFirst: boolean;
  isLast: boolean;
  onSave: (name: string, color: string) => Promise<void>;
  onMoveUp: () => Promise<void>;
  onMoveDown: () => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [name, setName] = useState(stage.name);
  const [color, setColor] = useState(stage.color);
  const [saving, setSaving] = useState(false);

  const hasChanges = name.trim() !== stage.name || color !== stage.color;

  async function handleSaveClick() {
    setSaving(true);
    await onSave(name, color);
    setSaving(false);
  }

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl border border-stone-200 bg-stone-50/60 p-2.5">
      {/* Reorder Up / Down Buttons */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => void onMoveUp()}
          disabled={isFirst}
          aria-label={`Move ${stage.name} up`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => void onMoveDown()}
          disabled={isLast}
          aria-label={`Move ${stage.name} down`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Stage Color Dot Preview + Selector */}
      <div className="flex items-center gap-2">
        <span
          className="h-3 w-3 rounded-full shrink-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        <select
          aria-label={`Color for ${stage.name}`}
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="min-h-9 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800 focus:border-stone-900 focus:outline-none"
        >
          {STAGE_COLORS.map((c) => (
            <option key={c.hex} value={c.hex}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Stage Name Input */}
      <input
        type="text"
        aria-label={`Stage name for ${stage.name}`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 min-w-36 min-h-9 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
      />

      {/* Save & Delete Actions */}
      <div className="flex items-center gap-1.5">
        {hasChanges && (
          <button
            type="button"
            onClick={() => void handleSaveClick()}
            disabled={saving}
            className="min-h-9 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        )}
        <button
          type="button"
          onClick={() => void onDelete()}
          aria-label={`Delete ${stage.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
