import {
  WaitlistTableClient,
  type AdminWaitlistRow,
} from '@/components/admin/WaitlistTableClient';
import { requirePlatformAdmin } from '@/lib/supabase/admin-auth';

export default async function AdminWaitlistPage() {
  const { adminClient } = await requirePlatformAdmin();

  const { data } = await adminClient
    .from('waitlist')
    .select('id, name, email, phone, business_type, message, created_at')
    .order('created_at', { ascending: false });

  const rows = (data ?? []) as AdminWaitlistRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Waitlist
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Early access submissions from the public landing page.
        </p>
      </div>

      <WaitlistTableClient rows={rows} />
    </div>
  );
}
