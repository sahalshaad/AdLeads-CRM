import Link from 'next/link';
import {
  Building2,
  ClipboardList,
  Clock,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  listAllAuthUsers,
  requirePlatformAdmin,
} from '@/lib/supabase/admin-auth';
import { LEAD_SOURCES } from '@/types/database';

export default async function AdminOverviewPage() {
  const { adminClient } = await requirePlatformAdmin();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoIso = sevenDaysAgo.toISOString();

  // Fetch overview data in parallel on the server
  const [
    workspacesResult,
    leadsResult,
    waitlistResult,
    platformAdminsResult,
    allUsers,
  ] = await Promise.all([
    adminClient.from('workspaces').select('id, status, created_at'),
    adminClient.from('leads').select('id, source, created_at'),
    adminClient.from('waitlist').select('id, created_at'),
    adminClient.from('platform_admins').select('user_id'),
    listAllAuthUsers(adminClient),
  ]);

  const workspaces = workspacesResult.data ?? [];
  const leads = leadsResult.data ?? [];
  const waitlist = waitlistResult.data ?? [];
  const platformAdminIds = new Set(
    (platformAdminsResult.data ?? []).map((row) => row.user_id)
  );

  const totalWorkspaces = workspaces.length;
  const activeWorkspaces = workspaces.filter(
    (w) => w.status !== 'suspended'
  ).length;
  const suspendedWorkspaces = totalWorkspaces - activeWorkspaces;

  const totalUsers = allUsers.filter(
    (u) => !platformAdminIds.has(u.id)
  ).length;
  const totalLeads = leads.length;
  const recentLeadsCount = leads.filter(
    (lead) => lead.created_at >= sevenDaysAgoIso
  ).length;

  const totalWaitlist = waitlist.length;
  const recentWaitlistCount = waitlist.filter(
    (row) => row.created_at >= sevenDaysAgoIso
  ).length;

  // Group leads by source
  const sourceCounts = LEAD_SOURCES.map((src) => ({
    ...src,
    count: leads.filter((lead) => lead.source === src.value).length,
  }));
  const maxSourceCount = Math.max(1, ...sourceCounts.map((s) => s.count));

  // Build simple 7-day daily bucket chart for new leads
  const dailyBuckets: { label: string; count: number }[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date();
    day.setUTCHours(0, 0, 0, 0);
    day.setUTCDate(day.getUTCDate() - offset);
    const dayKey = day.toISOString().slice(0, 10);
    const label = day.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const count = leads.filter(
      (lead) => lead.created_at.slice(0, 10) === dayKey
    ).length;
    dailyBuckets.push({ label, count });
  }
  const maxDailyCount = Math.max(1, ...dailyBuckets.map((b) => b.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Activity across all workspaces, users, leads, and waitlist signups.
          </p>
        </div>

        <Link
          href="/admin/workspaces"
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
        >
          Manage workspaces
        </Link>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium uppercase tracking-wider">
              Workspaces
            </span>
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {totalWorkspaces}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {activeWorkspaces} active · {suspendedWorkspaces} suspended
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total users
            </span>
            <Users className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {totalUsers}
          </p>
          <p className="mt-1 text-xs text-stone-500">Customer accounts</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total leads
            </span>
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {totalLeads}
          </p>
          <p className="mt-1 text-xs text-stone-500">Across all workspaces</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium uppercase tracking-wider">
              New leads (7d)
            </span>
            <Clock className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {recentLeadsCount}
          </p>
          <p className="mt-1 text-xs text-stone-500">Last 7 days</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium uppercase tracking-wider">
              Waitlist signups
            </span>
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {totalWaitlist}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {recentWaitlistCount} in last 7 days
          </p>
        </div>
      </div>

      {/* Simple Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Leads by Source */}
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-base font-semibold text-stone-900">
            Leads by source
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Breakdown of captured leads across ad platforms and manual entries.
          </p>

          <div className="mt-5 space-y-3.5">
            {sourceCounts.map((src) => {
              const widthPercent =
                src.count === 0
                  ? 0
                  : Math.max(4, Math.round((src.count / maxSourceCount) * 100));

              return (
                <div key={src.value}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="inline-flex items-center gap-2 font-medium text-stone-700">
                      <span
                        className={`h-2 w-2 rounded-full ${src.dotClass}`}
                        aria-hidden="true"
                      />
                      {src.label}
                    </span>
                    <span className="font-mono text-stone-600">{src.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-stone-800 transition-all"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Last 7 Days Leads Trend */}
        <section className="rounded-xl border border-stone-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              New leads — last 7 days (UTC)
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Daily lead volume across all workspaces.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-3 h-44 pt-4">
            {dailyBuckets.map((bucket) => {
              const heightPercent =
                bucket.count === 0
                  ? 4
                  : Math.max(12, Math.round((bucket.count / maxDailyCount) * 100));

              return (
                <div
                  key={bucket.label}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <span className="font-mono text-[11px] text-stone-600">
                    {bucket.count}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md ${
                        bucket.count > 0 ? 'bg-stone-900' : 'bg-stone-200'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                      title={`${bucket.label}: ${bucket.count} leads`}
                    />
                  </div>
                  <span className="text-[10px] text-stone-500 text-center leading-tight">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
