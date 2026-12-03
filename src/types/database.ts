// =============================================================================
// TypeScript types matching our Supabase Postgres tables
// =============================================================================

export type LeadSource =
  | 'facebook'
  | 'instagram'
  | 'snapchat'
  | 'google'
  | 'tiktok'
  | 'manual'
  | 'other';

export type CustomFieldType = 'text' | 'number' | 'date';

export type WorkspaceRole = 'owner' | 'member';

export type WorkspaceStatus = 'active' | 'suspended';

export interface Workspace {
  id: string;
  name: string;
  default_country_code: string;
  status: WorkspaceStatus;
  created_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
}

export interface Stage {
  id: string;
  workspace_id: string;
  name: string;
  position: number;
  color: string;
  created_at: string;
}

export interface Lead {
  id: string;
  workspace_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  source: LeadSource;
  campaign_name: string | null;
  ad_name: string | null;
  stage_id: string | null;
  notes: string | null;
  meta_leadgen_id: string | null;
  meta_form_id: string | null;
  meta_page_id: string | null;
  created_at: string;
}

// Safe public representation of a connected Facebook Page (never includes the token!)
export interface MetaConnectionPublic {
  id: string;
  workspace_id: string;
  page_id: string;
  page_name: string;
  status: 'connected' | 'disconnected' | 'error';
  last_lead_at: string | null;
  created_at: string;
}

export interface CustomField {
  id: string;
  workspace_id: string;
  label: string;
  type: CustomFieldType;
  created_at: string;
}

export interface LeadCustomValue {
  id: string;
  lead_id: string;
  custom_field_id: string;
  value: string | null;
}

// Lead joined with its stage info for easy display in tables and cards
export interface LeadWithStage extends Lead {
  stage: Stage | null;
}

// Display labels and Tailwind badge styles for every lead source.
// Ready for future Meta, Snapchat, Google, and TikTok integrations.
export const LEAD_SOURCES: {
  value: LeadSource;
  label: string;
  badgeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'facebook',
    label: 'Facebook',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dotClass: 'bg-blue-600',
  },
  {
    value: 'instagram',
    label: 'Instagram',
    badgeClass: 'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-600/20',
    dotClass: 'bg-pink-600',
  },
  {
    value: 'snapchat',
    label: 'Snapchat',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25',
    dotClass: 'bg-amber-400',
  },
  {
    value: 'google',
    label: 'Google',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dotClass: 'bg-emerald-600',
  },
  {
    value: 'tiktok',
    label: 'TikTok',
    badgeClass: 'bg-zinc-900 text-zinc-50 ring-1 ring-inset ring-zinc-900',
    dotClass: 'bg-cyan-400',
  },
  {
    value: 'manual',
    label: 'Manual',
    badgeClass: 'bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-500/20',
    dotClass: 'bg-stone-500',
  },
  {
    value: 'other',
    label: 'Other',
    badgeClass: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20',
    dotClass: 'bg-violet-500',
  },
];

export const STAGE_COLORS = [
  { label: 'Blue', hex: '#3b82f6' },
  { label: 'Amber', hex: '#f59e0b' },
  { label: 'Violet', hex: '#8b5cf6' },
  { label: 'Emerald', hex: '#10b981' },
  { label: 'Rose', hex: '#f43f5e' },
  { label: 'Cyan', hex: '#06b6d4' },
  { label: 'Stone', hex: '#78716c' },
];
