import type { LeadSource } from '@/types/database';

// =============================================================================
// Shared Ad-Platform Connector Types
// =============================================================================
// Every ad platform connector (Meta now, Snapchat/TikTok/Google later) converts
// platform-specific lead payloads into this common NormalizedIncomingLead shape.

export interface NormalizedIncomingLead {
  name: string;
  phone: string | null;
  email: string | null;
  source: LeadSource;
  campaign_name: string | null;
  ad_name: string | null;
  notes: string | null;
  external_lead_id: string;
  external_form_id: string | null;
  external_account_id: string | null;
}

export interface LeadConnector {
  platform: 'meta' | 'snapchat' | 'tiktok' | 'google';
  verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean;
}
