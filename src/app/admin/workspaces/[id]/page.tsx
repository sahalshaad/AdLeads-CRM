import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { WorkspaceActionsClient } from '@/components/admin/WorkspaceActionsClient';
import {
  listAllAuthUsers,
  requirePlatformAdmin,
} from '@/lib/supabase/admin-auth';
import { LEAD_SOURCES } from '@/types/database';

interface WorkspaceDetailPageProps {
  params: Promise<{ id: string }>;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatDateTime(iso: string | null) {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default async function AdminWorkspaceDetailPage({
  params,
}: WorkspaceDetailPageProps) {
  const { adminClient } = await requirePlatformAdmin();
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  const { data: workspace, error } = await adminClient
    .from('workspaces')
    .select('id, name, status, default_country_code, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error || !workspace) {
    notFound();
  }

  // Note: For meta_connections, select ONLY safe display fields (NEVER encrypted_access_token)
  const [membersResult, stagesResult, leadsResult, metaResult, allUsers] =
    await Promise.all([
      adminClient
        .from('workspace_members')
        .select('id, user_id, role, created_at')
        .eq('workspace_id', id)
        .order('created_at', { ascending: true }),
      adminClient
        .from('stages')
        .select('id, name, color, position')
        .eq('workspace_id', id)
        .order('position', { ascending: true }),
      adminClient
        .from('leads')
        .select('id, stage_id, source, created_at')
        .eq('workspace_id', id)
        .order('created_at', { ascending: false }),
      adminClient
        .from('meta_connections')
        .select('id, page_name, status, last_lead_at, created_at')
        .eq('workspace_id', id)
        .order('created_at', { ascending: false }),
      listAllAuthUsers(adminClient),
    ]);

  const userEmailById = new Map<string, string>(
    allUsers.map((u) => [u.id, u.email ?? 'Unknown'])
  );

  const members = (membersResult.data ?? []).map((m) => ({
    ...m,
    email: userEmailById.get(m.user_id) ?? 'Unknown',
  }));
  const stages = stagesResult.data ?? [];
  const leads = leadsResult.data ?? [];
  const metaConnections = metaResult.data ?? [];

  const lastLeadAt = leads[0]?.created_at ?? null;
  const unassignedCount = leads.filter((l) => !l.stage_id).length;

  const stageCounts = stages.map((stage) => ({
    ...stage,
    count: leads.filter((l) => l.stage_id === stage.id).length,
  }));

  const sourceCounts = LEAD_SOURCES.map((src) => ({
    ...src,
    count: leads.filter((l) => l.source === src.value).length,
  }));

  const status = workspace.status === 'suspended' ? 'suspended' : 'active';

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/workspaces"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Workspaces
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            {workspace.name}
          </h1>
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
              status === 'suspended'
                ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
            }`}
          >
            {status === 'suspended' ? 'Suspended' : 'Active'}
          </span>
        </div>

        <p className="mt-1 text-xs text-stone-500">
          Created {formatDateTime(workspace.created_at)} · Default WhatsApp
          country code +{workspace.default_country_code ?? '91'} · Last lead
          received: {formatDateTime(lastLeadAt)}
        </p>
      </div>

      {/* Actions Card */}
      <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-stone-900 mb-3">
          Workspace actions
        </h2>
        <WorkspaceActionsClient
          workspaceId={workspace.id}
          workspaceName={workspace.name}
          status={status}
        />
      </section>

      {/* Lead Counts by Stage & Source */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-stone-900">
              Leads by stage
            </h2>
            <span className="font-mono text-xs text-stone-500">
              {leads.length} total
            </span>
          </div>

          <div className="space-y-2.5">
            {stageCounts.map((stage) => (
              <div
                key={stage.id}
                className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50/70 px-3 py-2 text-sm"
              >
                <span className="inline-flex items-center gap-2 text-stone-800">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                    aria-hidden="true"
                  />
                  {stage.name}
                </span>
                <span className="font-mono text-xs font-medium text-stone-700">
                  {stage.count}
                </span>
              </div>
            ))}
            {unassignedCount > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50/70 px-3 py-2 text-sm">
                <span className="text-stone-600">Unassigned</span>
                <span className="font-mono text-xs font-medium text-stone-700">
                  {unassignedCount}
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-stone-900">
              Leads by source
            </h2>
            <span className="font-mono text-xs text-stone-500">
              {leads.length} total
            </span>
          </div>

          <div className="space-y-2.5">
            {sourceCounts.map((src) => (
              <div
                key={src.value}
                className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50/70 px-3 py-2 text-sm"
              >
                <span className="inline-flex items-center gap-2 text-stone-800">
                  <span
                    className={`h-2 w-2 rounded-full ${src.dotClass}`}
                    aria-hidden="true"
                  />
                  {src.label}
                </span>
                <span className="font-mono text-xs font-medium text-stone-700">
                  {src.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Members & Connected Meta Pages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-stone-900 mb-4">
            Members ({members.length})
          </h2>
          {members.length === 0 ? (
            <p className="text-sm text-stone-500">No members in this workspace.</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-stone-900">{member.email}</p>
                    <p className="text-xs text-stone-500">
                      Joined {formatDateTime(member.created_at)}
                    </p>
                  </div>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-stone-700">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-stone-900 mb-4">
            Connected Meta Pages ({metaConnections.length})
          </h2>
          {metaConnections.length === 0 ? (
            <p className="text-sm text-stone-500">
              No Facebook Pages connected yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {metaConnections.map((conn) => (
                <div
                  key={conn.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-stone-900">
                      {conn.page_name}
                    </p>
                    <p className="text-xs text-stone-500">
                      Last lead: {formatDateTime(conn.last_lead_at)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      conn.status === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                        : conn.status === 'error'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                          : 'bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-300'
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
