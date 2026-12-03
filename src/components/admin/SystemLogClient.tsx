'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, XCircle } from 'lucide-react';

export interface WebhookEventRow {
  id: string;
  raw_payload: unknown;
  processed: boolean;
  error_message: string | null;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  admin_email: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: unknown;
  created_at: string;
}

interface SystemLogClientProps {
  webhookEvents: WebhookEventRow[];
  auditLogs: AuditLogRow[];
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
}

// Displays Meta webhook debug logs and owner admin audit logs.
export function SystemLogClient({
  webhookEvents,
  auditLogs,
}: SystemLogClientProps) {
  const [activeTab, setActiveTab] = useState<'webhooks' | 'audit'>('webhooks');
  const [filter, setFilter] = useState<'all' | 'processed' | 'errors'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredWebhooks = useMemo(() => {
    if (filter === 'processed') {
      return webhookEvents.filter((e) => e.processed && !e.error_message);
    }
    if (filter === 'errors') {
      return webhookEvents.filter((e) => !e.processed || Boolean(e.error_message));
    }
    return webhookEvents;
  }, [webhookEvents, filter]);

  return (
    <div className="space-y-4">
      {/* Tab switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('webhooks')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'webhooks'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Meta webhook events ({webhookEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Admin audit log ({auditLogs.length})
          </button>
        </div>

        {activeTab === 'webhooks' && (
          <div className="flex items-center gap-1.5 text-xs">
            {(['all', 'processed', 'errors'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-lg px-2.5 py-1.5 font-medium capitalize transition-colors cursor-pointer ${
                  filter === item
                    ? 'bg-stone-900 text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Meta Webhook Events */}
      {activeTab === 'webhooks' &&
        (filteredWebhooks.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            No Meta webhook events match this filter yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWebhooks.map((event) => {
              const isExpanded = expandedId === event.id;
              const hasError = Boolean(event.error_message);

              return (
                <div
                  key={event.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {event.processed && !hasError ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Processed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          {event.processed ? 'Warning / Error' : 'Failed'}
                        </span>
                      )}
                      <span className="font-mono text-xs text-stone-500">
                        {formatDateTime(event.created_at)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : event.id)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                    >
                      {isExpanded ? 'Hide payload' : 'View payload'}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {event.error_message && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                      {event.error_message}
                    </div>
                  )}

                  {isExpanded && (
                    <pre className="rounded-lg bg-stone-900 p-3 text-xs text-stone-100 overflow-x-auto">
                      {JSON.stringify(event.raw_payload, null, 2)}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        ))}

      {/* Admin Audit Log */}
      {activeTab === 'audit' &&
        (auditLogs.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            No admin actions logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="px-4 py-3 text-xs text-stone-500 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-800">
                      {log.admin_email ?? 'Unknown'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-xs text-stone-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-600">
                      {log.target_type ?? '—'}
                      {log.target_id ? `:${log.target_id.slice(0, 8)}` : ''}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-600">
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}
