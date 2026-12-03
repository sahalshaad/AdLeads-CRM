// =============================================================================
// Shared Waitlist Validation & Business Type Options
// =============================================================================
// Used by both the Early Access form (client) and /api/waitlist (server)
// so validation rules stay identical in one place.

export const BUSINESS_TYPES = [
  'Real Estate',
  'Clinic / Healthcare',
  'Education / Coaching',
  'E-commerce / Retail',
  'Marketing Agency',
  'Local Services',
  'Other',
] as const;

export interface WaitlistFormInput {
  name: string;
  email: string;
  phone: string;
  business_type: string;
  message?: string;
}

export interface WaitlistCleanValues {
  name: string;
  email: string;
  phone: string;
  business_type: string;
  message: string | null;
}

export type WaitlistFieldErrors = Partial<
  Record<keyof WaitlistFormInput, string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateWaitlistInput(raw: unknown):
  | { ok: true; values: WaitlistCleanValues }
  | { ok: false; errors: WaitlistFieldErrors } {
  const input = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const businessType =
    typeof input.business_type === 'string' ? input.business_type.trim() : '';
  const rawMessage =
    typeof input.message === 'string' ? input.message.trim() : '';

  const errors: WaitlistFieldErrors = {};

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!email || !EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  // Count numeric digits so formats like "+91 98765 43210" or "050-123-4567" work
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 18 || phone.length > 40) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }

  if (businessType.length < 2 || businessType.length > 100) {
    errors.business_type = 'Please select your business type.';
  }

  if (rawMessage.length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    values: {
      name,
      email: email.toLowerCase(),
      phone,
      business_type: businessType,
      message: rawMessage.length > 0 ? rawMessage : null,
    },
  };
}
