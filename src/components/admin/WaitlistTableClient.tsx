'use client';

import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

export interface AdminWaitlistRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  business_type: string;
  message: string | null;
  created_at: string;
}

interface WaitlistTableClientProps {
  rows: AdminWaitlistRow[];
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Waitlist table with per-row "Copy email" button and server-backed "Export CSV" button.
export function WaitlistTableClient({ rows }: WaitlistTableClientProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopyEmail(id: string, email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Fallback if clipboard API is blocked
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          {rows.length} early access submission{rows.length === 1 ? '' : 's'}
        </p>

        <a
          href="/api/admin/waitlist/export"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          No early access signups yet.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone / WhatsApp</th>
                  <th className="px-4 py-3">Business type</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((row) => {
                  const isCopied = copiedId === row.id;
                  return (
                    <tr key={row.id} className="hover:bg-stone-50/70 align-top">
                      <td className="px-4 py-3.5 font-medium text-stone-900">
                        {row.name}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-stone-700">{row.email}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(row.id, row.email)}
                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="h-3 w-3 text-emerald-600"
                                  aria-hidden="true"
                                />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                Copy email
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-stone-700">
                        {row.phone}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                          {row.business_type}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-600 max-w-xs">
                        {row.message ? (
                          <span className="whitespace-pre-wrap break-words">
                            {row.message}
                          </span>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-500 whitespace-nowrap">
                        {formatDateTime(row.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {rows.map((row) => {
              const isCopied = copiedId === row.id;
              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-stone-900">{row.name}</p>
                      <p className="text-xs text-stone-500">
                        {row.business_type}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyEmail(row.id, row.email)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-emerald-600"
                            aria-hidden="true"
                          />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy email
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-stone-700 break-all">
                    {row.email}
                  </p>
                  <p className="font-mono text-xs text-stone-600">
                    {row.phone}
                  </p>
                  {row.message && (
                    <p className="rounded-lg bg-stone-50 p-2.5 text-xs text-stone-700">
                      {row.message}
                    </p>
                  )}
                  <p className="text-[11px] text-stone-400">
                    {formatDateTime(row.created_at)}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
