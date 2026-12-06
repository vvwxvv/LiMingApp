/**
 * sanitize.js - thin adapter for the generated import routes.
 *
 * The factory's import routes call `sanitizeRecord(record, config)`; this app's
 * single sanitizer is `sanitizeData(config, data)` (valid fields + json fields
 * + string coercion). Keep ONE implementation and adapt the argument order here
 * instead of shipping a second sanitizer.
 */
import { sanitizeData } from "@/app/api/_lib/dataSanitize";

export function sanitizeRecord(record, config) {
  return sanitizeData(config, record || {});
}

export default sanitizeRecord;
