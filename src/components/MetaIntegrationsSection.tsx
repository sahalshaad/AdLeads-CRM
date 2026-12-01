'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  RefreshCw,
  Trash2,
  Unplug,
} from 'lucide-react';
import type { MetaConnectionPublic } from '@/types/database';

interface MetaIntegrationsSectionProps {
  initialConnections: MetaConnectionPublic[];
  metaConfigured: boolean;
  selectPagesMode: boolean;
  initialMetaError: string | null;
}

interface AvailablePage {
  id: string;
  name: string;
}

export function MetaIntegrationsSection({
  initialConnections,
  metaConfigured,
  selectPagesMode,
  initialMetaError,
}: MetaIntegrationsSectionProps) {
  const router = useRouter();
  const [connections, setConnections] =
    useState<MetaConnectionPublic[]>(initialConnections);

  // Page picker state after Facebook OAuth returns
  const [availablePages, setAvailablePages] = useState<AvailablePage[]>([]);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [loadingPages, setLoadingPages] = useState(selectPagesMode);
  const [connectingPages, setConnectingPages] = useState(false);

  // Sync & disconnect feedback
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDisconnectId, setConfirmDisconnectId] = useState<string | null>(
    null
  );
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    initialMetaError === 'missing_config'
      ? 'Meta environment variables are not configured yet. Add META_APP_ID, META_APP_SECRET, TOKEN_ENCRYPTION_KEY, and SUPABASE_SERVICE_ROLE_KEY to .env.local.'
      : initialMetaError
  );

  // If redirected back from Facebook OAuth (?meta_select_pages=1), load the user's Pages
  useEffect(() => {
    if (!selectPagesMode) return;

    let cancelled = false;
    async function loadPages() {
      setLoadingPages(true);
      try {
        const res = await fetch('/api/meta/pages');
        const data = (await res.json()) as {
          pages?: AvailablePage[];
          error?: string;
        };

        if (cancelled) return;
        if (!res.ok) {
          setError(data.error ?? 'Could not load your Facebook Pages.');
          setLoadingPages(false);
          return;
        }

        const pages = data.pages ?? [];
        setAvailablePages(pages);
        // Pre-select if there is only one Page
        if (pages.length === 1) {
          setSelectedPageIds([pages[0].id]);
        }
        setLoadingPages(false);
      } catch {
        if (!cancelled) {
          setError('Network error while loading Facebook Pages.');
          setLoadingPages(false);
        }
      }
    }

    void loadPages();
    return () => {
      cancelled = true;
    };
  }, [selectPagesMode]);

  function togglePageSelection(pageId: string) {
    setSelectedPageIds((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  }

  async function handleConnectSelectedPages() {
    if (selectedPageIds.length === 0) {
      setError('Select at least one Facebook Page to connect.');
      return;
    }

    setConnectingPages(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch('/api/meta/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageIds: selectedPageIds }),
      });

      const data = (await res.json()) as {
        connections?: MetaConnectionPublic[];
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? 'Failed to connect selected Pages.');
        setConnectingPages(false);
        return;
      }

      const newlyConnected = data.connections ?? [];
      setConnections((prev) => {
        const byPageId = new Map(prev.map((c) => [c.page_id, c]));
        newlyConnected.forEach((c) => byPageId.set(c.page_id, c));
        return Array.from(byPageId.values());
      });

      setAvailablePages([]);
      setSelectedPageIds([]);
      setConnectingPages(false);
      setNotice(
        `Connected ${newlyConnected.length} Facebook Page${
          newlyConnected.length === 1 ? '' : 's'
        } and subscribed to Lead Ads.`
      );
      router.replace('/settings');
      router.refresh();
    } catch {
      setError('Network error while connecting Facebook Pages.');
      setConnectingPages(false);
    }
  }

  async function handleSyncRecentLeads(connection: MetaConnectionPublic) {
    setSyncingId(connection.id);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/meta/connections/${connection.id}/sync`, {
        method: 'POST',
      });
      const data = (await res.json()) as {
        formsChecked?: number;
        importedCount?: number;
        skippedDuplicates?: number;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? 'Could not sync leads from Meta.');
        setSyncingId(null);
        return;
      }

      const imported = data.importedCount ?? 0;
      const skipped = data.skippedDuplicates ?? 0;
      const forms = data.formsChecked ?? 0;

      if (imported > 0) {
        setConnections((prev) =>
          prev.map((c) =>
            c.id === connection.id
              ? { ...c, last_lead_at: new Date().toISOString() }
              : c
          )
        );
      }

      setNotice(
        `Synced "${connection.page_name}" (${forms} form${
          forms === 1 ? '' : 's'
        }): imported ${imported} new lead${
          imported === 1 ? '' : 's'
        }, skipped ${skipped} existing.`
      );
      setSyncingId(null);
      router.refresh();
    } catch {
      setError('Network error while syncing recent leads.');
      setSyncingId(null);
    }
  }

  async function handleDisconnect(connection: MetaConnectionPublic) {
    setDisconnectingId(connection.id);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/meta/connections/${connection.id}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? 'Could not disconnect Facebook Page.');
        setDisconnectingId(null);
        return;
      }

      setConnections((prev) => prev.filter((c) => c.id !== connection.id));
      setConfirmDisconnectId(null);
      setDisconnectingId(null);
      setNotice(`Disconnected "${connection.page_name}".`);
      router.refresh();
    } catch {
      setError('Network error while disconnecting.');
      setDisconnectingId(null);
    }
  }

  function formatTimestamp(ts: string | null) {
    if (!ts) return 'No leads received yet';
    return new Date(ts).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return (
    <section
      id="integrations"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Integrations — Meta Lead Ads
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Connect your Facebook Page so Facebook &amp; Instagram Lead Ads
            appear automatically in this workspace.
          </p>
        </div>

        <a
          href="/api/meta/connect"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shrink-0"
        >
          <svg
            className="h-4 w-4 fill-current"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
          Connect Facebook
        </a>
      </div>

      {!metaConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 leading-relaxed">
          <strong>Setup needed before connecting:</strong> Add{' '}
          <code>META_APP_ID</code>, <code>META_APP_SECRET</code>,{' '}
          <code>META_WEBHOOK_VERIFY_TOKEN</code>,{' '}
          <code>TOKEN_ENCRYPTION_KEY</code>, and{' '}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> to your environment variables.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          {notice}
        </div>
      )}

      {/* Facebook Page Picker (shown right after Facebook OAuth login) */}
      {selectPagesMode && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-stone-900">
            Choose Facebook Page(s) to connect
          </h3>

          {loadingPages ? (
            <p className="text-sm text-stone-600">
              Loading the Facebook Pages you manage...
            </p>
          ) : availablePages.length === 0 ? (
            <p className="text-sm text-stone-600">
              No Facebook Pages were returned for your account. Make sure you
              are an admin of a Facebook Page and granted Page permissions.
            </p>
          ) : (
            <>
              <ul className="space-y-2">
                {availablePages.map((page) => (
                  <li key={page.id}>
                    <label className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 cursor-pointer hover:border-stone-300">
                      <input
                        type="checkbox"
                        checked={selectedPageIds.includes(page.id)}
                        onChange={() => togglePageSelection(page.id)}
                        className="h-4 w-4 rounded accent-stone-900"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-stone-900 truncate">
                          {page.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          Page ID: {page.id}
                        </p>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleConnectSelectedPages()}
                  disabled={connectingPages}
                  className="inline-flex min-h-9 items-center rounded-lg bg-stone-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
                >
                  {connectingPages
                    ? 'Connecting & subscribing...'
                    : 'Connect Selected Pages'}
                </button>
                <button
                  type="button"
                  onClick={() => router.replace('/settings')}
                  className="inline-flex min-h-9 items-center rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Connected Pages List */}
      {connections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
          No Facebook Pages connected yet. Click{' '}
          <strong className="text-stone-700">Connect Facebook</strong> above to
          start receiving Meta Lead Ads automatically.
        </div>
      ) : (
        <ul className="space-y-3">
          {connections.map((connection) => (
            <li
              key={connection.id}
              className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-sm text-stone-900 truncate">
                    {connection.page_name}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      connection.status === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        connection.status === 'connected'
                          ? 'bg-emerald-500'
                          : 'bg-rose-500'
                      }`}
                      aria-hidden="true"
                    />
                    {connection.status === 'connected'
                      ? 'Connected'
                      : connection.status}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  Page ID: {connection.page_id} · Last lead:{' '}
                  {formatTimestamp(connection.last_lead_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSyncRecentLeads(connection)}
                  disabled={syncingId === connection.id}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      syncingId === connection.id ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {syncingId === connection.id
                    ? 'Syncing...'
                    : 'Sync recent leads'}
                </button>

                {confirmDisconnectId !== connection.id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnectId(connection.id)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
                  >
                    <Unplug className="h-3.5 w-3.5" aria-hidden="true" />
                    Disconnect
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1">
                    <button
                      type="button"
                      onClick={() => void handleDisconnect(connection)}
                      disabled={disconnectingId === connection.id}
                      className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      {disconnectingId === connection.id
                        ? 'Removing...'
                        : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDisconnectId(null)}
                      className="px-2 py-1 text-xs font-medium text-stone-700 hover:bg-white rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
