import { NextResponse } from 'next/server';
import { decryptToken } from '@/lib/crypto/tokens';
import {
  fetchMetaLeadById,
  verifyMetaWebhookSignature,
} from '@/lib/meta/client';
import { saveMetaLeadToWorkspace } from '@/lib/meta/sync';
import { createAdminClient } from '@/lib/supabase/admin';

interface MetaWebhookPayload {
  object?: string;
  entry?: Array<{
    id?: string;
    changes?: Array<{
      field?: string;
      value?: {
        leadgen_id?: string;
        page_id?: string;
        form_id?: string;
      };
    }>;
  }>;
}

// GET /api/meta/webhook -> Meta webhook verification handshake
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN;

  if (
    mode === 'subscribe' &&
    expectedToken &&
    token === expectedToken &&
    challenge
  ) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

// POST /api/meta/webhook -> Receives real-time Lead Ads notifications from Meta
export async function POST(request: Request) {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret) {
    return NextResponse.json(
      { error: 'META_APP_SECRET is not configured' },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get('x-hub-signature-256');

  // Reject requests that do not have a valid Meta HMAC-SHA256 signature
  if (!verifyMetaWebhookSignature(rawBody, signature, appSecret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: MetaWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as MetaWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const admin = createAdminClient();

  // Save the raw webhook payload for debugging
  const { data: eventRow } = await admin
    .from('meta_webhook_events')
    .insert({
      raw_payload: payload,
      processed: false,
    })
    .select('id')
    .single();

  const errors: string[] = [];

  try {
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        if (change.field !== 'leadgen') continue;

        const leadgenId = change.value?.leadgen_id;
        const pageId = change.value?.page_id ?? entry.id;
        const formId = change.value?.form_id ?? null;

        if (!leadgenId || !pageId) {
          errors.push('Missing leadgen_id or page_id in webhook change.');
          continue;
        }

        // Find every workspace connected to this Facebook Page
        const { data: connections, error: connError } = await admin
          .from('meta_connections')
          .select('id, workspace_id, page_id, encrypted_access_token')
          .eq('page_id', pageId)
          .eq('status', 'connected');

        if (connError) {
          errors.push(connError.message);
          continue;
        }

        if (!connections || connections.length === 0) {
          errors.push(`No active workspace connection found for page ${pageId}.`);
          continue;
        }

        for (const connection of connections) {
          try {
            const pageToken = decryptToken(connection.encrypted_access_token);
            const metaLead = await fetchMetaLeadById(leadgenId, pageToken);

            await saveMetaLeadToWorkspace({
              workspaceId: connection.workspace_id,
              pageId: connection.page_id,
              connectionId: connection.id,
              metaLead,
              fallbackFormId: formId,
            });
          } catch (leadErr) {
            const msg =
              leadErr instanceof Error ? leadErr.message : 'Unknown error';
            errors.push(`Lead ${leadgenId} (page ${pageId}): ${msg}`);
          }
        }
      }
    }

    if (eventRow?.id) {
      await admin
        .from('meta_webhook_events')
        .update({
          processed: errors.length === 0,
          error_message: errors.length > 0 ? errors.join(' | ') : null,
        })
        .eq('id', eventRow.id);
    }
  } catch (err) {
    const fatalMsg = err instanceof Error ? err.message : 'Processing failed';
    if (eventRow?.id) {
      await admin
        .from('meta_webhook_events')
        .update({
          processed: false,
          error_message: fatalMsg,
        })
        .eq('id', eventRow.id);
    }
  }

  // Always return 200 quickly after signature check so Meta does not flood retries
  return NextResponse.json({ received: true });
}
