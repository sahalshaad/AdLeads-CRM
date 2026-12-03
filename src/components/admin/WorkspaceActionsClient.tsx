'use client';

import { useState } from 'react';
import { PauseCircle, PlayCircle, Trash2 } from 'lucide-react';
import {
  deleteWorkspaceAction,
  reactivateWorkspaceAction,
  suspendWorkspaceAction,
} from '@/app/admin/actions';

interface WorkspaceActionsClientProps {
  workspaceId: string;
  workspaceName: string;
  status: 'active' | 'suspended';
}

// Handles Suspend, Reactivate, and confirmed Delete actions for a workspace.
export function WorkspaceActionsClient({
  workspaceId,
  workspaceName,
  status,
}: WorkspaceActionsClientProps) {
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggleStatus() {
    setError(null);
    setLoadingStatus(true);
    const result =
      status === 'suspended'
        ? await reactivateWorkspaceAction(workspaceId)
        : await suspendWorkspaceAction(workspaceId);

    if (!result.ok) {
      setError(result.error ?? 'Could not update workspace status.');
    }
    setLoadingStatus(false);
  }

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    const result = await deleteWorkspaceAction(workspaceId, confirmText);
    if (result && !result.ok) {
      setError(result.error ?? 'Could not delete workspace.');
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {status === 'suspended' ? (
          <button
            type="button"
            onClick={handleToggleStatus}
            disabled={loadingStatus || deleting}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            {loadingStatus ? 'Reactivating...' : 'Reactivate workspace'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleToggleStatus}
            disabled={loadingStatus || deleting}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <PauseCircle className="h-4 w-4" aria-hidden="true" />
            {loadingStatus ? 'Suspending...' : 'Suspend workspace'}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setShowDeleteConfirm((prev) => !prev);
            setConfirmText('');
            setError(null);
          }}
          disabled={loadingStatus || deleting}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete workspace
        </button>
      </div>

      {showDeleteConfirm && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3">
          <p className="text-sm font-medium text-rose-900">
            Permanently delete &ldquo;{workspaceName}&rdquo;?
          </p>
          <p className="text-xs text-rose-800 leading-relaxed">
            This permanently deletes all leads, pipeline stages, custom fields,
            and connected Page records for this workspace. This cannot be undone.
          </p>
          <div>
            <label
              htmlFor="confirm-workspace-name"
              className="block text-xs font-medium text-rose-900 mb-1"
            >
              Type <strong>{workspaceName}</strong> to confirm:
            </label>
            <input
              id="confirm-workspace-name"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={workspaceName}
              className="w-full max-w-sm min-h-10 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-sm text-stone-900 focus:border-rose-700 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDelete}
              disabled={
                deleting || confirmText.trim() !== workspaceName.trim()
              }
              className="inline-flex min-h-9 items-center rounded-lg bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Confirm permanent delete'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDeleteConfirm(false);
                setConfirmText('');
              }}
              disabled={deleting}
              className="inline-flex min-h-9 items-center rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
