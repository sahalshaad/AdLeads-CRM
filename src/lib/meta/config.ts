// =============================================================================
// Meta Graph API Configuration
// =============================================================================
// Keep the Graph API version in ONE place so upgrading later is a one-line edit.
// Latest stable Meta Graph API version as of November 2026: v27.0.

export const META_GRAPH_API_VERSION = 'v27.0';
export const META_GRAPH_BASE_URL = `https://graph.facebook.com/${META_GRAPH_API_VERSION}`;
export const META_OAUTH_BASE_URL = `https://www.facebook.com/${META_GRAPH_API_VERSION}/dialog/oauth`;

// Permissions requested during Facebook Login so we can list Pages,
// read Lead Ads forms & leads, read ad/campaign names, and subscribe webhooks.
export const META_OAUTH_SCOPES = [
  'pages_show_list',
  'pages_manage_metadata',
  'pages_read_engagement',
  'leads_retrieval',
  'ads_read',
];

export function isMetaConfigured(): boolean {
  return Boolean(
    process.env.META_APP_ID &&
      process.env.META_APP_SECRET &&
      process.env.TOKEN_ENCRYPTION_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getMetaAppConfig() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;

  if (!appId || !appSecret) {
    throw new Error(
      'Missing META_APP_ID or META_APP_SECRET in environment variables.'
    );
  }

  return { appId, appSecret };
}

export function getMetaRedirectUri(fallbackOrigin?: string): string {
  const base =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
    fallbackOrigin?.replace(/\/$/, '') ||
    'http://localhost:3000';
  return `${base}/api/meta/callback`;
}
