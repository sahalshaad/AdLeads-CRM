// =============================================================================
// WhatsApp Deep-Link Helper
// =============================================================================
// Builds a https://wa.me/<digits> URL using the workspace's default country
// code (e.g. "91" for India) whenever a lead's phone has no country code.

export function sanitizeCountryCode(raw: string | null | undefined): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  return digits || '91';
}

export function buildWhatsAppUrl(
  phone: string | null | undefined,
  defaultCountryCode = '91'
): string | null {
  if (!phone) return null;

  const trimmed = phone.trim();
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) return null;

  const countryCode = sanitizeCountryCode(defaultCountryCode);

  // Case 1: Phone explicitly starts with "+" (already includes country code)
  if (trimmed.startsWith('+')) {
    return `https://wa.me/${digitsOnly}`;
  }

  // Case 2: International dialing prefix "00" (strip leading 00)
  if (trimmed.startsWith('00') && digitsOnly.length > 4) {
    return `https://wa.me/${digitsOnly.slice(2)}`;
  }

  // Strip any local trunk "0" prefix (e.g. 09876543210 -> 9876543210)
  const localDigits = digitsOnly.replace(/^0+/, '');
  if (!localDigits) return null;

  // Case 3: Number already starts with the country code and has extra subscriber digits
  if (localDigits.startsWith(countryCode) && localDigits.length > 10) {
    return `https://wa.me/${localDigits}`;
  }

  // Case 4: Local phone number without country code -> prepend workspace default
  return `https://wa.me/${countryCode}${localDigits}`;
}
