'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ShieldCheck } from 'lucide-react';

export interface AdminUserRow {
  id: string;
  email: string;
  workspaceId: string | null;
  workspaceName: string | null;
  role: string | null;
  isPlatformAdmin: boolean;
  createdAt: string;
  lastSignInAt: string | null;
}

interface UsersTableClientProps {
  users: AdminUserRow[];
}

function formatDateTime(iso: string | null) {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Searchable, mobile-friendly table of users (hides platform admins by default).
export function UsersTableClient({ users }: UsersTableClientProps) {
  const [search, setSearch] = useState('');
  const [showAdmins, setShowAdmins] = useState(false);

  const adminCount = users.filter((u) => u.isPlatformAdmin).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (!showAdmins && u.isPlatformAdmin) {
        return false;
      }
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        (u.workspaceName ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, search, showAdmins]);

  return (
    <div className="space-y-4">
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
            placeholder="Search email or workspace..."
            aria-label="Search users"
            className="w-full min-h-10 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
        </div>

        {adminCount > 0 && (
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showAdmins}
              onChange={(e) => setShowAdmins(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
            />
            Show platform admins ({adminCount})
          </label>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          No users match your filter.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Workspace</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Last sign-in</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3.5 font-medium text-stone-900">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{user.email}</span>
                        {user.isPlatformAdmin && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                            <ShieldCheck
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Platform Admin
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {user.workspaceId && user.workspaceName ? (
                        <Link
                          href={`/admin/workspaces/${user.workspaceId}`}
                          className="text-stone-800 underline underline-offset-4 hover:text-stone-950"
                        >
                          {user.workspaceName}
                        </Link>
                      ) : (
                        <span className="text-stone-400">No workspace</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {user.role ? (
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-stone-700">
                          {user.role}
                        </span>
                      ) : (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-stone-500">
                      {formatDateTime(user.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-stone-500">
                      {formatDateTime(user.lastSignInAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="rounded-xl border border-stone-200 bg-white p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-stone-900 break-all">
                      {user.email}
                    </p>
                    {user.isPlatformAdmin && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        Platform Admin
                      </span>
                    )}
                  </div>
                  {user.role && (
                    <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-stone-700">
                      {user.role}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600">
                  Workspace:{' '}
                  {user.workspaceId && user.workspaceName ? (
                    <Link
                      href={`/admin/workspaces/${user.workspaceId}`}
                      className="font-medium text-stone-900 underline underline-offset-4"
                    >
                      {user.workspaceName}
                    </Link>
                  ) : (
                    'None'
                  )}
                </p>
                <p className="text-xs text-stone-500">
                  Created {formatDateTime(user.createdAt)} · Last sign-in:{' '}
                  {formatDateTime(user.lastSignInAt)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
