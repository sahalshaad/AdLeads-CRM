import { createHmac, timingSafeEqual } from 'crypto';
import {
  META_GRAPH_BASE_URL,
  META_OAUTH_BASE_URL,
  META_OAUTH_SCOPES,
  getMetaAppConfig,
} from './config';

// =============================================================================
// Meta Graph API Client Helpers
// =============================================================================
// Handles OAuth, Page listing, webhook subscriptions, and fetching Lead Ads data.

export interface MetaPageItem {
  id: string;
  name: string;
  access_token: string;
  tasks?: string[];
}

export interface MetaFieldDataItem {
  name: string;
  values: string[];
}

export interface MetaGraphLead {
  id: string;
  created_time?: string;
  ad_id?: string;
  ad_name?: string;
  adset_id?: string;
  adset_name?: string;
  campaign_id?: string;
  campaign_name?: string;
  form_id?: string;
  platform?: string;
  field_data?: MetaFieldDataItem[];
}

export interface MetaLeadForm {
  id: string;
  name: string;
  status?: string;
}

// Helper for calling the Meta Graph API and raising clear error messages
async function metaFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
  });

  const data = (await response.json()) as T & {
    error?: { message?: string; code?: number };
  };

  if (!response.ok || (data && typeof data === 'object' && 'error' in data && data.error)) {
    const message =
      data?.error?.message || `Meta Graph API error (HTTP ${response.status})`;
    throw new Error(message);
  }

  return data;
}

// Build the Facebook Login URL that asks the user to grant Lead Ads permissions
export function buildMetaOAuthUrl(state: string, redirectUri: string): string {
  const { appId } = getMetaAppConfig();
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    state,
    scope: META_OAUTH_SCOPES.join(','),
    response_type: 'code',
  });

  return `${META_OAUTH_BASE_URL}?${params.toString()}`;
}

// Exchange OAuth code -> short-lived user token -> long-lived user token.
// Requesting /me/accounts with a long-lived user token gives us non-expiring Page tokens.
export async function exchangeCodeForLongLivedUserToken(
  code: string,
  redirectUri: string
): Promise<string> {
  const { appId, appSecret } = getMetaAppConfig();

  const tokenParams = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });

  const shortLived = await metaFetch<{ access_token: string }>(
    `${META_GRAPH_BASE_URL}/oauth/access_token?${tokenParams.toString()}`
  );

  const exchangeParams = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: shortLived.access_token,
  });

  const longLived = await metaFetch<{ access_token: string }>(
    `${META_GRAPH_BASE_URL}/oauth/access_token?${exchangeParams.toString()}`
  );

  return longLived.access_token;
}

// List Facebook Pages the logged-in user manages
export async function fetchUserManagedPages(
  userAccessToken: string
): Promise<MetaPageItem[]> {
  const params = new URLSearchParams({
    fields: 'id,name,access_token,tasks',
    limit: '100',
    access_token: userAccessToken,
  });

  const result = await metaFetch<{ data: MetaPageItem[] }>(
    `${META_GRAPH_BASE_URL}/me/accounts?${params.toString()}`
  );

  return result.data ?? [];
}

// Subscribe a Page to our app's "leadgen" webhook events
export async function subscribePageToLeadgen(
  pageId: string,
  pageAccessToken: string
): Promise<void> {
  const params = new URLSearchParams({
    subscribed_fields: 'leadgen',
    access_token: pageAccessToken,
  });

  await metaFetch<{ success: boolean }>(
    `${META_GRAPH_BASE_URL}/${encodeURIComponent(pageId)}/subscribed_apps?${params.toString()}`,
    { method: 'POST' }
  );
}

// Unsubscribe a Page when disconnecting from Settings
export async function unsubscribePageFromLeadgen(
  pageId: string,
  pageAccessToken: string
): Promise<void> {
  const params = new URLSearchParams({
    access_token: pageAccessToken,
  });

  await metaFetch<{ success: boolean }>(
    `${META_GRAPH_BASE_URL}/${encodeURIComponent(pageId)}/subscribed_apps?${params.toString()}`,
    { method: 'DELETE' }
  );
}

// Fetch a single lead's form answers and ad/campaign info from Graph API
export async function fetchMetaLeadById(
  leadgenId: string,
  pageAccessToken: string
): Promise<MetaGraphLead> {
  const fields = [
    'id',
    'created_time',
    'ad_id',
    'ad_name',
    'adset_id',
    'adset_name',
    'campaign_id',
    'campaign_name',
    'form_id',
    'platform',
    'field_data',
  ].join(',');

  const params = new URLSearchParams({
    fields,
    access_token: pageAccessToken,
  });

  const lead = await metaFetch<MetaGraphLead>(
    `${META_GRAPH_BASE_URL}/${encodeURIComponent(leadgenId)}?${params.toString()}`
  );

  // Fallback: if ad_id exists but ad_name or campaign_name is missing, look up the ad node
  if (lead.ad_id && (!lead.ad_name || !lead.campaign_name)) {
    try {
      const adParams = new URLSearchParams({
        fields: 'name,campaign{name}',
        access_token: pageAccessToken,
      });
      const adInfo = await metaFetch<{
        name?: string;
        campaign?: { name?: string };
      }>(
        `${META_GRAPH_BASE_URL}/${encodeURIComponent(lead.ad_id)}?${adParams.toString()}`
      );
      if (!lead.ad_name && adInfo.name) {
        lead.ad_name = adInfo.name;
      }
      if (!lead.campaign_name && adInfo.campaign?.name) {
        lead.campaign_name = adInfo.campaign.name;
      }
    } catch {
      // Non-fatal: still save the lead even if ad metadata lookup lacks ads_read
    }
  }

  return lead;
}

// List all Lead Ads forms belonging to a connected Facebook Page
export async function fetchPageLeadForms(
  pageId: string,
  pageAccessToken: string
): Promise<MetaLeadForm[]> {
  const params = new URLSearchParams({
    fields: 'id,name,status',
    limit: '50',
    access_token: pageAccessToken,
  });

  const result = await metaFetch<{ data: MetaLeadForm[] }>(
    `${META_GRAPH_BASE_URL}/${encodeURIComponent(pageId)}/leadgen_forms?${params.toString()}`
  );

  return result.data ?? [];
}

// Fetch the most recent leads submitted on a specific Lead Ads form
export async function fetchFormRecentLeads(
  formId: string,
  pageAccessToken: string,
  limit = 25
): Promise<MetaGraphLead[]> {
  const fields = [
    'id',
    'created_time',
    'ad_id',
    'ad_name',
    'campaign_id',
    'campaign_name',
    'form_id',
    'platform',
    'field_data',
  ].join(',');

  const params = new URLSearchParams({
    fields,
    limit: String(limit),
    access_token: pageAccessToken,
  });

  const result = await metaFetch<{ data: MetaGraphLead[] }>(
    `${META_GRAPH_BASE_URL}/${encodeURIComponent(formId)}/leads?${params.toString()}`
  );

  return result.data ?? [];
}

// Verify Meta's X-Hub-Signature-256 webhook header using META_APP_SECRET
export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
): boolean {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const receivedHex = signatureHeader.slice('sha256='.length);
  const expectedHex = createHmac('sha256', appSecret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const receivedBuf = Buffer.from(receivedHex, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  if (receivedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(receivedBuf, expectedBuf);
}
