'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Plus, Search, Users, X } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { LEAD_SOURCES, type Lead, type Stage } from '@/types/database';
import { SourceBadge } from './SourceBadge';
import { StagePill } from './StagePill';

interface LeadsTableClientProps {
  leads: Lead[];
  stages: Stage[];
  defaultCountryCode: string;
}

// Interactive table & filter bar for the Leads page.
export function LeadsTableClient({
  leads,
  stages,
  defaultCountryCode,
}: LeadsTableClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Map stage_id -> Stage object for quick lookup
  const stageMap = useMemo(() => {
    const map = new Map<string, Stage>();
    stages.forEach((stage) => map.set(stage.id, stage));
    return map;
  }, [stages]);

  // Filter leads in memory so search and dropdowns feel instant
  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return leads.filter((lead) => {
      if (sourceFilter !== 'all' && lead.source !== sourceFilter) {
        return false;
      }

      if (stageFilter === 'unassigned' && lead.stage_id !== null) {
        return false;
      }
      if (
        stageFilter !== 'all' &&
        stageFilter !== 'unassigned' &&
        lead.stage_id !== stageFilter
      ) {
        return false;
      }

      if (!query) return true;

      const searchableText = [
        lead.name,
        lead.phone ?? '',
        lead.email ?? '',
        lead.campaign_name ?? '',
        lead.ad_name ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [leads, searchQuery, sourceFilter, stageFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || sourceFilter !== 'all' || stageFilter !== 'all';

  function clearFilters() {
    setSearchQuery('');
    setSourceFilter('all');
    setStageFilter('all');
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Leads
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track and manage every incoming lead in your workspace.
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

      {/* Search and Filter Controls */}
      <search>
        <div className="rounded-xl border border-stone-200 bg-white p-3 sm:p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search Box */}
            <div className="sm:col-span-2">
              <label htmlFor="lead-search" className="sr-only">
                Search leads
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="lead-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, phone, email, campaign..."
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full min-h-10 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                />
              </div>
            </div>

            {/* Filter by Source */}
            <div>
              <label htmlFor="source-filter" className="sr-only">
                Filter by source
              </label>
              <select
                id="source-filter"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              >
                <option value="all">All sources</option>
                {LEAD_SOURCES.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Stage */}
            <div>
              <label htmlFor="stage-filter" className="sr-only">
                Filter by stage
              </label>
              <select
                id="stage-filter"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="w-full min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              >
                <option value="all">All stages</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
                <option value="unassigned">Unassigned</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs text-stone-500">
              <span>
                Showing {filteredLeads.length} of {leads.length} leads
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-medium text-stone-700 hover:text-stone-900 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            </div>
          )}
        </div>
      </search>

      {/* Empty State 1: Brand new workspace with no leads yet */}
      {leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-600">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-stone-900">
            No leads yet
          </h2>
          <p className="mt-1.5 mx-auto max-w-sm text-sm text-stone-600">
            Your workspace is ready! Add your first lead manually now—later,
            leads from Meta, Snapchat, and other ad platforms will flow in here
            automatically.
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
      ) : filteredLeads.length === 0 ? (
        /* Empty State 2: Filters returned 0 results */
        <div className="rounded-2xl border border-stone-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-stone-900">
            No leads match your current search or filters
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your filters or searching with a different keyword.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
              <thead className="bg-stone-50/80 text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Phone
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Source
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Stage
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    WhatsApp
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 bg-white">
                {filteredLeads.map((lead) => {
                  const stage = lead.stage_id
                    ? stageMap.get(lead.stage_id)
                    : null;
                  const whatsappUrl = buildWhatsAppUrl(
                    lead.phone,
                    defaultCountryCode
                  );
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-stone-50/80 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="font-medium text-stone-900 hover:underline underline-offset-4"
                        >
                          {lead.name}
                        </Link>
                        {lead.campaign_name && (
                          <p className="text-xs text-stone-500 mt-0.5 truncate max-w-xs">
                            {lead.campaign_name}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-stone-600 whitespace-nowrap">
                        {lead.phone || '—'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <SourceBadge source={lead.source} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StagePill stage={stage} />
                      </td>
                      <td className="px-4 py-3.5 text-stone-500 whitespace-nowrap">
                        {formatDate(lead.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Message on WhatsApp
                          </a>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="space-y-3 md:hidden">
            {filteredLeads.map((lead) => {
              const stage = lead.stage_id ? stageMap.get(lead.stage_id) : null;
              const whatsappUrl = buildWhatsAppUrl(
                lead.phone,
                defaultCountryCode
              );
              return (
                <div
                  key={lead.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-medium text-stone-900 hover:underline underline-offset-4 block truncate"
                      >
                        {lead.name}
                      </Link>
                      <p className="text-sm text-stone-600 mt-0.5">
                        {lead.phone || 'No phone'}
                      </p>
                    </div>
                    <SourceBadge source={lead.source} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                    <div className="flex items-center gap-2">
                      <StagePill stage={stage} />
                      <span className="text-xs text-stone-500">
                        {formatDate(lead.created_at)}
                      </span>
                    </div>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
