// Parsing for stored date strings.
//
// The app has two shapes in the wild:
//   ISO            "2026-11-24T09:12:00.000Z"   (Prisma, CSV imports)
//   legacy local   "11-29-2026-19-48-23"        (api_shell getCurrentFormattedDate)
// Slicing the raw string only works for ISO, so every date read goes through
// parseStoredDate(); anything unrecognised returns null instead of a bogus month.

const LEGACY = /^(\d{2})-(\d{2})-(\d{4})-(\d{2})-(\d{2})-(\d{2})$/;

/** @returns {Date|null} */
export function parseStoredDate(value) {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const legacy = s.match(LEGACY);
  if (legacy) {
    const [, mo, d, y, h, mi, se] = legacy;
    // The legacy formatter used local getters, so read it back as local time.
    const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(se));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  // Only ISO-like strings reach the generic parser: new Date() happily turns
  // "11-29-2" into November 2002, which would invent a month that never existed.
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  const dt = new Date(s);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/** "YYYY-MM" in UTC, or null. */
export function monthKey(value) {
  const d = parseStoredDate(value);
  if (!d) return null;
  return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
}

/** "YYYY" in UTC, or null. */
export function yearKey(value) {
  const d = parseStoredDate(value);
  if (!d) return null;
  return String(d.getUTCFullYear());
}

/** "YYYY-MM-DD" in UTC, or "" when unparseable. */
export function dayKey(value) {
  const d = parseStoredDate(value);
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}
