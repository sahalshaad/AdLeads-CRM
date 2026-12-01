'use client';

import { useState, type DragEvent } from 'react';
import Link from 'next/link';
import { GripVertical, Kanban, Phone, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Lead, Stage } from '@/types/database';
import { SourceBadge } from './SourceBadge';

interface PipelineBoardClientProps {
  initialLeads: Lead[];
  stages: Stage[];
}

// Kanban pipeline board: one column per stage, with drag-and-drop between columns
// plus an accessible stage selector on each card for mobile/keyboard users.
export function PipelineBoardClient({
  initialLeads,
  stages,
}: PipelineBoardClientProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unassignedLeads = leads.filter((lead) => !lead.stage_id);

  async function moveLeadToStage(leadId: string, nextStageId: string | null) {
    const targetLead = leads.find((l) => l.id === leadId);
    if (!targetLead || targetLead.stage_id === nextStageId) return;

    const previousStageId = targetLead.stage_id;
    setError(null);

    // Optimistic UI update so moving a card feels instant
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, stage_id: nextStageId } : lead
      )
    );

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('leads')
      .update({ stage_id: nextStageId })
      .eq('id', leadId);

    if (updateError) {
      // Roll back on failure
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId ? { ...lead, stage_id: previousStageId } : lead
        )
      );
      setError(`Could not move lead: ${updateError.message}`);
    }
  }

  function handleDragStart(e: DragEvent<HTMLDivElement>, leadId: string) {
    setDraggedLeadId(leadId);
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e: DragEvent<HTMLElement>, columnKey: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnKey) {
      setDragOverColumn(columnKey);
    }
  }

  function handleDragLeave(columnKey: string) {
    if (dragOverColumn === columnKey) {
      setDragOverColumn(null);
    }
  }

  function handleDrop(
    e: DragEvent<HTMLElement>,
    targetStageId: string | null
  ) {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    setDraggedLeadId(null);
    setDragOverColumn(null);

    if (droppedId) {
      void moveLeadToStage(droppedId, targetStageId);
    }
  }

  function formatShortDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Pipeline
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Drag and drop leads between stages to update their status.
          </p>
        </div>

        <Link
          href="/leads/new"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Lead
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-600">
            <Kanban className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-stone-900">
            Your pipeline is empty
          </h2>
          <p className="mt-1.5 mx-auto max-w-sm text-sm text-stone-600">
            Add your first lead to start moving prospects from New to Sold.
          </p>
          <div className="mt-6">
            <Link
              href="/leads/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add your first lead
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          {stages.map((stage) => {
            const stageLeads = leads.filter(
              (lead) => lead.stage_id === stage.id
            );
            const isDragOver = dragOverColumn === stage.id;

            return (
              <section
                key={stage.id}
                aria-label={`${stage.name} stage`}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={() => handleDragLeave(stage.id)}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={`flex w-72 shrink-0 flex-col rounded-xl border bg-stone-100/70 transition-colors ${
                  isDragOver
                    ? 'border-stone-900 bg-stone-200/60 ring-2 ring-stone-900/10'
                    : 'border-stone-200'
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between border-b border-stone-200/80 bg-white/80 px-3.5 py-3 rounded-t-xl">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: stage.color }}
                      aria-hidden="true"
                    />
                    <h2 className="truncate text-sm font-semibold text-stone-900">
                      {stage.name}
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex-1 space-y-2.5 p-2.5 min-h-40">
                  {stageLeads.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-stone-300/80 text-xs text-stone-400">
                      Drop leads here
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverColumn(null);
                        }}
                        className={`group rounded-lg border border-stone-200 bg-white p-3 shadow-xs transition-all cursor-grab active:cursor-grabbing ${
                          draggedLeadId === lead.id
                            ? 'opacity-50 scale-[0.98]'
                            : 'hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/leads/${lead.id}`}
                            className="font-medium text-sm text-stone-900 hover:underline underline-offset-4 leading-snug"
                          >
                            {lead.name}
                          </Link>
                          <GripVertical
                            className="h-4 w-4 shrink-0 text-stone-300 group-hover:text-stone-500"
                            aria-hidden="true"
                          />
                        </div>

                        {lead.phone && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-600">
                            <Phone className="h-3 w-3 text-stone-400" aria-hidden="true" />
                            {lead.phone}
                          </p>
                        )}

                        {lead.campaign_name && (
                          <p className="mt-1 truncate text-xs text-stone-500">
                            {lead.campaign_name}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <SourceBadge source={lead.source} />
                          <span className="text-[11px] text-stone-400">
                            {formatShortDate(lead.created_at)}
                          </span>
                        </div>

                        {/* Keyboard & Mobile Accessible Stage Switcher */}
                        <div className="mt-2.5 border-t border-stone-100 pt-2">
                          <label
                            htmlFor={`move-${lead.id}`}
                            className="sr-only"
                          >
                            Move {lead.name} to stage
                          </label>
                          <select
                            id={`move-${lead.id}`}
                            value={lead.stage_id ?? ''}
                            onChange={(e) =>
                              void moveLeadToStage(
                                lead.id,
                                e.target.value || null
                              )
                            }
                            className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs text-stone-700 focus:border-stone-900 focus:bg-white focus:outline-none"
                          >
                            {stages.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                Stage: {opt.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            );
          })}

          {/* Show Unassigned column only if any leads have stage_id = null */}
          {unassignedLeads.length > 0 && (
            <section
              aria-label="Unassigned leads"
              onDragOver={(e) => handleDragOver(e, 'unassigned')}
              onDragLeave={() => handleDragLeave('unassigned')}
              onDrop={(e) => handleDrop(e, null)}
              className="flex w-72 shrink-0 flex-col rounded-xl border border-stone-200 bg-stone-100/70"
            >
              <div className="flex items-center justify-between border-b border-stone-200/80 bg-white/80 px-3.5 py-3 rounded-t-xl">
                <h2 className="text-sm font-semibold text-stone-700">
                  Unassigned
                </h2>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                  {unassignedLeads.length}
                </span>
              </div>
              <div className="flex-1 space-y-2.5 p-2.5">
                {unassignedLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    className="rounded-lg border border-stone-200 bg-white p-3 shadow-xs cursor-grab"
                  >
                    <Link
                      href={`/leads/${lead.id}`}
                      className="font-medium text-sm text-stone-900 hover:underline"
                    >
                      {lead.name}
                    </Link>
                    <div className="mt-2 flex items-center justify-between">
                      <SourceBadge source={lead.source} />
                      <select
                        aria-label={`Move ${lead.name} to stage`}
                        value=""
                        onChange={(e) =>
                          void moveLeadToStage(lead.id, e.target.value || null)
                        }
                        className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs text-stone-700"
                      >
                        <option value="">Assign stage...</option>
                        {stages.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
