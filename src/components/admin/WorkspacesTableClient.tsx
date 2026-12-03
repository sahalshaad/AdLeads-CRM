'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpDown, Search } from 'lucide-react';

export interface AdminWorkspaceRow {
  id: string;
  name: string;
  ownerEmail: string;
  memberCount: number;
  leadCount: number;
  metaConnected: boolean;
  createdAt: string;
  status: 'active' | 'suspended';
}

type SortField = 'createdAt' | 'name' | 'memberCount' | 'leadCount' | 'status';

interface WorkspacesTableClientProps {
  workspaces: AdminWorkspaceRow[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Searchable, sortable table of all workspaces. Clicking any row opens its detail page.
export function WorkspacesTableClient({
  workspaces,
}: WorkspacesTableClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortAsc, setSortAsc] = useState(false);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'name');
    }
  }

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = workspaces.filter((ws) => {
      if (!query) return true;
      return (
        ws.name.toLowerCase().includes(query) ||
        ws.ownerEmail.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'memberCount') {
        comparison = a.memberCount - b.memberCount;
      } else if (sortField === 'leadCount') {
        comparison = a.leadCount - b.leadCount;
      } else if (sortField === 'status') {
        comparison = a.status.localeCompare(b.status);
      } else {
        comparison = a.createdAt.localeCompare(b.createdAt);
      }
      return sortAsc ? comparison : -comparison;
    });
  }, [workspaces, search, sortField, sortAsc]);

  return (
    <div className="space-y-4">
      {/* Search + Sort controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workspace or owner email..."
            aria-label="Search workspaces"
            className="w-full min-h-10 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="workspace-sort" className="text-stone-500 font-medium">
            Sort by:
          </label>
          <select
            id="workspace-sort"
            value={sortField}
            onChange={(e) => handleSort(e.target.value as SortField)}
            className="min-h-9 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-stone-900 focus:outline-none"
          >
            <option value="createdAt">Created date</option>
            <option value="name">Name</option>
            <option value="leadCount">Leads</option>
            <option value="memberCount">Members</option>
            <option value="status">Status</option>
          </select>
          <button
            type="button"
            onClick={() => setSortAsc((prev) => !prev)}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            {sortAsc ? 'Asc' : 'Desc'}
          </button>
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          No workspaces match your search.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-stone-900 cursor-pointer"
                    >
                      Workspace
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Owner email</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('memberCount')}
                      className="inline-flex items-center gap-1 hover:text-stone-900 cursor-pointer"
                    >
                      Members
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('leadCount')}
                      className="inline-flex items-center gap-1 hover:text-stone-900 cursor-pointer"
                    >
                      Leads
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Meta connected</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-stone-900 cursor-pointer"
                    >
                      Created
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-stone-900 cursor-pointer"
                    >
                      Status
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredAndSorted.map((ws) => (
                  <tr
                    key={ws.id}
                    onClick={() => router.push(`/admin/workspaces/${ws.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/admin/workspaces/${ws.id}`);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-stone-50 cursor-pointer transition-colors focus-visible:outline-none focus-visible:bg-stone-100"
                  >
                    <td className="px-4 py-3.5 font-medium text-stone-900">
                      {ws.name}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {ws.ownerEmail}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-stone-700">
                      {ws.memberCount}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-stone-700">
                      {ws.leadCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          ws.metaConnected
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                            : 'bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-300'
                        }`}
                      >
                        {ws.metaConnected ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-stone-500">
                      {formatDate(ws.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          ws.status === 'suspended'
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                            : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                        }`}
                      >
                        {ws.status === 'suspended' ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {filteredAndSorted.map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => router.push(`/admin/workspaces/${ws.id}`)}
                className="w-full text-left rounded-xl border border-stone-200 bg-white p-4 space-y-2 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-stone-900">{ws.name}</p>
                    <p className="text-xs text-stone-500">{ws.ownerEmail}</p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      ws.status === 'suspended'
                        ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                        : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                    }`}
                  >
                    {ws.status === 'suspended' ? 'Suspended' : 'Active'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 pt-1">
                  <span>{ws.memberCount} members</span>
                  <span>{ws.leadCount} leads</span>
                  <span>Meta: {ws.metaConnected ? 'Yes' : 'No'}</span>
                  <span>{formatDate(ws.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
