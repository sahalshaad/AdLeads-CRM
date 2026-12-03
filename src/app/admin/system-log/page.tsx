import {
  SystemLogClient,
  type AuditLogRow,
  type WebhookEventRow,
} from '@/components/admin/SystemLogClient';
import { requirePlatformAdmin } from '@/lib/supabase/admin-auth';

export default async function AdminSystemLogPage() {
  const { adminClient } = await requirePlatformAdmin();

  const [webhookResult, auditResult] = await Promise.all([
    adminClient
      .from('meta_webhook_events')
      .select('id, raw_payload, processed, error_message, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    adminClient
      .from('admin_audit_log')
      .select(
        'id, admin_email, action, target_type, target_id, details, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const webhookEvents = (webhookResult.data ?? []) as WebhookEventRow[];
  const auditLogs = (auditResult.data ?? []) as AuditLogRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          System Log
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Recent Meta webhook deliveries and admin audit history.
        </p>
      </div>

      <SystemLogClient webhookEvents={webhookEvents} auditLogs={auditLogs} />
    </div>
  );
}
