/**
 * Public-form input rules.
 *
 * A public form (contact, newsletter) may only submit the fields its config
 * lists, and those fields must be plain strings with a sane length. This runs
 * BEFORE sanitizeData(), because sanitizeData stringifies objects — a type check
 * after it would happily store "[object Object]".
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_MAX_LENGTH = 500;

/** Keep only the keys a public form is allowed to submit. */
export function pickPublicFields(data, allowed) {
  if (!data || typeof data !== "object" || !Array.isArray(allowed)) return data;
  const keep = new Set(allowed);
  return Object.fromEntries(Object.entries(data).filter(([key]) => keep.has(key)));
}

/**
 * Validate + trim a public submission.
 *
 * @param {{ publicWrite?: boolean, publicCreateFields?: string[], publicFieldMaxLength?: Record<string, number> }} config
 * @param {unknown} data raw request body
 * @returns {{ data: object } | { error: string }}
 */
export function validatePublicFields(config, data) {
  if (!config?.publicWrite || !Array.isArray(config.publicCreateFields)) return { data };
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { error: "Invalid request body" };
  }

  const max = config.publicFieldMaxLength || {};
  const out = {};
  for (const field of config.publicCreateFields) {
    const raw = data[field];
    if (raw === undefined) continue;
    if (typeof raw !== "string") return { error: field + " must be a string" };
    const value = raw.trim();
    if (value.length > (max[field] || DEFAULT_MAX_LENGTH)) {
      return { error: field + " is too long" };
    }
    if (value) out[field] = value;
  }
  if (out.email && !EMAIL_RE.test(out.email)) return { error: "Invalid email format" };
  return { data: out };
}
