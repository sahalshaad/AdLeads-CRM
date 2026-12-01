import type { NormalizedIncomingLead } from '@/lib/connectors/types';
import type { MetaGraphLead } from './client';

// =============================================================================
// Meta Lead -> CRM Lead Mapper
// =============================================================================
// Converts Meta's field_data array and ad metadata into a clean CRM lead row.

const NAME_KEYS = new Set(['full_name', 'name']);
const FIRST_NAME_KEYS = new Set(['first_name', 'firstname']);
const LAST_NAME_KEYS = new Set(['last_name', 'lastname']);
const EMAIL_KEYS = new Set(['email', 'work_email']);
const PHONE_KEYS = new Set([
  'phone_number',
  'phone',
  'mobile',
  'work_phone_number',
  'whatsapp_number',
]);

function formatQuestionLabel(rawKey: string): string {
  return rawKey
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function mapMetaLeadToNormalized(
  metaLead: MetaGraphLead,
  pageId: string,
  fallbackFormId?: string | null
): NormalizedIncomingLead {
  let fullName = '';
  let firstName = '';
  let lastName = '';
  let email: string | null = null;
  let phone: string | null = null;
  const extraAnswers: string[] = [];

  for (const field of metaLead.field_data ?? []) {
    const key = field.name.trim().toLowerCase();
    const value = (field.values ?? []).filter(Boolean).join(', ').trim();
    if (!value) continue;

    if (NAME_KEYS.has(key) && !fullName) {
      fullName = value;
    } else if (FIRST_NAME_KEYS.has(key) && !firstName) {
      firstName = value;
    } else if (LAST_NAME_KEYS.has(key) && !lastName) {
      lastName = value;
    } else if (EMAIL_KEYS.has(key) && !email) {
      email = value;
    } else if (PHONE_KEYS.has(key) && !phone) {
      phone = value;
    } else {
      // Put any extra/custom form questions cleanly into Notes
      extraAnswers.push(`${formatQuestionLabel(field.name)}: ${value}`);
    }
  }

  const resolvedName =
    fullName ||
    [firstName, lastName].filter(Boolean).join(' ').trim() ||
    email ||
    phone ||
    'Meta Lead';

  // Meta reports "ig" or "instagram" for Instagram Lead Ads, "fb" / "facebook" for Facebook
  const platformRaw = (metaLead.platform ?? '').toLowerCase();
  const source =
    platformRaw === 'ig' || platformRaw.includes('instagram')
      ? 'instagram'
      : 'facebook';

  const notes =
    extraAnswers.length > 0
      ? `Meta Form Answers:\n${extraAnswers.join('\n')}`
      : null;

  return {
    name: resolvedName,
    phone,
    email,
    source,
    campaign_name: metaLead.campaign_name ?? null,
    ad_name: metaLead.ad_name ?? null,
    notes,
    external_lead_id: metaLead.id,
    external_form_id: metaLead.form_id ?? fallbackFormId ?? null,
    external_account_id: pageId,
  };
}
