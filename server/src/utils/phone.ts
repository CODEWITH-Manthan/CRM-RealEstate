/**
 * Normalise an Indian phone number for duplicate detection: digits only, last 10 digits
 * (drops +91 / 0 prefixes). Returns null when fewer than 10 digits remain.
 */
export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : null;
}
