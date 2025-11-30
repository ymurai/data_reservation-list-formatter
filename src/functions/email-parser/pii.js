// PII redaction utilities for logging
// Masks emails, phone numbers, typical reservation IDs, and name lines.

const NAME_LABEL_RE = /(^\s*(?:お名前|予約者|ご予約者)[:：]\s*)([^\n]+)$/gim;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Simple JP phone variants: 0X-XXXX-XXXX, 0XX-XXX-XXXX, 0XXX-XX-XXXX, without hyphens too
const PHONE_RE = /\b0\d{1,4}-?\d{1,4}-?\d{3,4}\b/g;
// Generic reservation/order IDs like ABCD-1234 or 8+ alnum
const RESERVATION_ID_RE = /\b[A-Z0-9]{3,}-?\d{3,}\b/gi;

function maskEmail(match) {
  const at = match.indexOf('@');
  if (at <= 1) return '***@***';
  const domain = match.slice(at + 1);
  return `***@${'*'.repeat(Math.min(domain.length, 3))}`; // don't leak domain
}

function maskPhone(match) {
  // Keep last 4 digits only
  const last4 = match.replace(/\D/g, '').slice(-4);
  return `****-****-${last4}`;
}

function maskNameLine(_, label, value) {
  // Replace entire value with *** (safe default)
  // Preserve trailing 様 or 敬称 if present
  const honorific = value.match(/(様|さま)$/);
  return `${label}***${honorific ? ' ' + honorific[1] : ''}`;
}

function maskReservationId() {
  return '****';
}

function redactPII(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(NAME_LABEL_RE, maskNameLine)
    .replace(EMAIL_RE, maskEmail)
    .replace(PHONE_RE, maskPhone)
    .replace(RESERVATION_ID_RE, maskReservationId);
}

function redactObject(value) {
  if (value == null) return value;
  if (typeof value === 'string') return redactPII(value);
  if (Array.isArray(value)) return value.map(redactObject);
  if (typeof value === 'object') {
    const out = {};
    for (const k of Object.keys(value)) {
      out[k] = redactObject(value[k]);
    }
    return out;
  }
  return value;
}

module.exports = { redactPII, redactObject };
