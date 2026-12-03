'use server';

import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import { getPlatformAdmin, logAdminAction } from '@/lib/supabase/admin-auth';

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Helper used by all workspace actions so we don't repeat auth/status update logic.
async function setWorkspaceStatus(
  workspaceId: string,
  nextStatus: 'active' | 'suspended'
): Promise<AdminActionResult> {
  const admin = await getPlatformAdmin();
  if (!admin) {
    notFound();
  }

  if (!UUID_PATTERN.test(workspaceId)) {
    return { ok: false, error: 'Invalid workspace ID.' };
  }

  const { data: workspace, error: fetchError } = await admin.adminClient
    .from('workspaces')
    .select('id, name, status')
    .eq('id', workspaceId)
    .maybeSingle();

  if (fetchError || !workspace) {
    return { ok: false, error: 'Workspace not found.' };
  }

  const { error: updateError } = await admin.adminClient
    .from('workspaces')
    .update({ status: nextStatus })
    .eq('id', workspaceId);

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  await logAdminAction(admin, {
    action:
      nextStatus === 'suspended' ? 'suspend_workspace' : 'reactivate_workspace',
    targetType: 'workspace',
    targetId: workspaceId,
    details: {
      workspace_name: workspace.name,
      previous_status: workspace.status,
      new_status: nextStatus,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/admin/workspaces');
  revalidatePath(`/admin/workspaces/${workspaceId}`);
  revalidatePath('/admin/system-log');

  return { ok: true };
}

export async function suspendWorkspaceAction(
  workspaceId: string
): Promise<AdminActionResult> {
  return setWorkspaceStatus(workspaceId, 'suspended');
}

export async function reactivateWorkspaceAction(
  workspaceId: string
): Promise<AdminActionResult> {
  return setWorkspaceStatus(workspaceId, 'active');
}

export async function deleteWorkspaceAction(
  workspaceId: string,
  confirmName: string
): Promise<AdminActionResult> {
  const admin = await getPlatformAdmin();
  if (!admin) {
    notFound();
  }

  if (!UUID_PATTERN.test(workspaceId)) {
    return { ok: false, error: 'Invalid workspace ID.' };
  }

  const { data: workspace, error: fetchError } = await admin.adminClient
    .from('workspaces')
    .select('id, name')
    .eq('id', workspaceId)
    .maybeSingle();

  if (fetchError || !workspace) {
    return { ok: false, error: 'Workspace not found.' };
  }

  if (confirmName.trim() !== workspace.name.trim()) {
    return {
      ok: false,
      error: `Please type "${workspace.name}" exactly to confirm deletion.`,
    };
  }

  // Record the audit log before deleting the workspace row
  await logAdminAction(admin, {
    action: 'delete_workspace',
    targetType: 'workspace',
    targetId: workspaceId,
    details: {
      workspace_name: workspace.name,
    },
  });

  const { error: deleteError } = await admin.adminClient
    .from('workspaces')
    .delete()
    .eq('id', workspaceId);

  if (deleteError) {
    return { ok: false, error: deleteError.message };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/workspaces');
  revalidatePath('/admin/users');
  revalidatePath('/admin/system-log');

  redirect('/admin/workspaces');
}
