import { NextResponse } from 'next/server';
import { getPlatformAdmin, logAdminAction } from '@/lib/supabase/admin-auth';

// Escapes a single CSV field and guards against Excel formula injection (=, +, -, @).
function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? '';
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

// GET /api/admin/waitlist/export -> Downloads all waitlist rows as a CSV file.
// Returns 404 to non-admins and logs the export in admin_audit_log.
export async function GET() {
  const admin = await getPlatformAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const { data: rows, error } = await admin.adminClient
    .from('waitlist')
    .select('id, name, email, phone, business_type, message, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to export waitlist.' },
      { status: 500 }
    );
  }

  const list = rows ?? [];

  await logAdminAction(admin, {
    action: 'export_waitlist_csv',
    targetType: 'waitlist',
    details: { exported_rows: list.length },
  });

  const header = [
    'Name',
    'Email',
    'Phone / WhatsApp',
    'Business Type',
    'Message',
    'Submitted At',
  ].join(',');

  const lines = list.map((row) =>
    [
      escapeCsvCell(row.name),
      escapeCsvCell(row.email),
      escapeCsvCell(row.phone),
      escapeCsvCell(row.business_type),
      escapeCsvCell(row.message),
      escapeCsvCell(row.created_at),
    ].join(',')
  );

  const csvContent = [header, ...lines].join('\r\n');
  const today = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="waitlist-signups-${today}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
