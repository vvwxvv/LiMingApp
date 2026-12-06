// Data normalisation shared by the API shells.
// Extracted from api_shell.js so the shell stays about routing, and so the
// rules can be unit-tested without a database.
import { getCurrentFormattedDate } from '../../../utils/dateFormatter.js';


export function validateRequiredFields(config, data) {
  if (!config.requiredFields.length) return { valid: true };
  const missingFields = config.requiredFields.filter(field => {
    const value = data[field];
    return value === undefined || value === null || value === '';
  });
  return { valid: missingFields.length === 0, missingFields };
}

export function sanitizeData(config, data, { isUpdate = false } = {}) {
  const sanitized = {};

  Object.entries(data).forEach(([key, value]) => {
    if (key === '_id' || key === 'id') return;
    if (!config.validFields.includes(key)) return;

    // Handle JSON object fields (e.g. Artwork.order) — pass plain objects
    // / arrays through untouched instead of stringifying them.
    if (config.jsonFields.includes(key)) {
      if (value === undefined || value === null || value === '') {
        sanitized[key] = null;
      } else if (typeof value === 'object') {
        sanitized[key] = value;
      } else {
        sanitized[key] = String(value);
      }
    }
    // Handle array fields
    else if (config.arrayFields.includes(key)) {
      if (Array.isArray(value)) {
        sanitized[key] = value
          .filter(item => item !== null && item !== undefined)
          .map(item => (item !== null && typeof item === 'object' ? item : String(item).trim()))
          .filter(item => (item !== null && typeof item === 'object') || item.length > 0);
      } else if (typeof value === 'string' && value.trim() !== '') {
        sanitized[key] = value.split('\n').map(s => s.trim()).filter(s => s.length > 0);
      } else {
        sanitized[key] = [];
      }
    }
    // Handle order/year — keep as string, allow empty → skip
    else if (key === 'order' || key === 'year') {
      if (value !== undefined && value !== null && value !== '') {
        sanitized[key] = String(value);
      }
      // If empty string, don't include (will use DB default or existing value)
    }
    // Default: pass through as string, empty string → null.
    // Objects never reach String(): `{a:1}` used to be stored as the literal
    // "[object Object]" and then rendered as content. A non-primitive here is a
    // client bug, so the field is dropped instead of corrupted.
    else {
      if (value === undefined || value === null || value === '') {
        sanitized[key] = null;
      } else if (typeof value === 'object' || typeof value === 'function') {
        sanitized[key] = null;
      } else {
        sanitized[key] = String(value);
      }
    }
  });

  // Timestamps: updatedAt always; createdAt only on insert, otherwise every
  // edit would rewrite the creation time.
  if (!sanitized.updatedAt && config.validFields.includes('updatedAt')) {
    sanitized.updatedAt = getCurrentFormattedDate();
  }
  if (!isUpdate && !sanitized.createdAt && config.validFields.includes('createdAt')) {
    sanitized.createdAt = getCurrentFormattedDate();
  }

  return sanitized;
}

/** Escape user input before it reaches $regex (ReDoS / unintended matches). */
const REGEX_SPECIALS = new Set('^$.*+?()[]{}|\\');

/** Escape user input before it reaches $regex (ReDoS / unintended matches). */
export function escapeRegex(value, maxLength = 100) {
  const text = String(value ?? '').slice(0, maxLength);
  let out = '';
  for (const ch of text) out += REGEX_SPECIALS.has(ch) ? '\\' + ch : ch;
  return out;
}

/**
 * Query fragment for ANONYMOUS list reads of collections that publish drafts.
 * Signed-in managers see everything; visitors must not see status=draft.
 */
export function publicDraftFilter(config, signedIn) {
  if (signedIn || !config?.publicHideDrafts) return {};
  return { status: { $nin: ['draft', 'Draft'] } };
}
