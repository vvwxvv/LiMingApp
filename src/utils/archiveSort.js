/**
 * archiveSort - the ONE ordering rule shared by the manager and the public API.
 *
 * Rule (confirmed):
 *   1. records with an order value sort by that value (numeric ascending)
 *   2. records without order sort by year (newest first), then by id
 *   3. records without order come BEFORE records with order (new works on top)
 *
 * The stored order value may be a string ("10") or a number, so we always
 * compare as numbers; null / undefined / "" / NaN all count as "no order".
 *
 * This module is now a thin factory so every collection can supply its own
 * order path and year parser without copying the rule. The legacy
 * archiveCompare / sortArchive exports are preserved and behave exactly as
 * before (artwork config: order.artist_page_order, first-4-digit year).
 */

// ── Year parsers ───────────────────────────────────────────────────────────
export const yearParsers = {
  /** "2014-2016" | "约2014" | "2014年" | "" -> 2014 / 0. */
  firstFourDigits: (year) => {
    const m = String(year || "").match(/\d{4}/);
    return m ? Number(m[0]) : 0;
  },
  /** ISO-ish date field: "2025-03-01" or "2025/04/20" -> 2025 / 0. */
  isoDate: (date) => {
    const m = String(date || "").match(/(?:^|\D)(\d{4})(?:[-/]\d|\s|$)/);
    return m ? Number(m[1]) : 0;
  },
};

/** Read a dotted path like "order.artist_page_order" from an object. */
export function getByPath(obj, path) {
  if (obj == null) return undefined;
  if (typeof path !== "string" || path === "") return undefined;
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

/** Coerce an order value to a number, or null when it means "no order". */
function toOrderNumber(value) {
  if (value == null || (typeof value === "string" && value.trim() === "")) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Factory for the shared ordering rule.
 *
 * @param {object} config
 * @param {(record) => any}  config.getOrder  read the order value for a record
 * @param {(record) => number} config.getYear  read a numeric year for a record
 * @param {(record) => string} config.getId    read a stable string id for a record
 * @returns {(a, b) => number} comparator
 */
export function makeArchiveCompare(config = {}) {
  const {
    getOrder = () => null,
    getYear = (r) => yearParsers.firstFourDigits(r && r.year),
    getId = (r) => String((r && r.id) ?? (r && r._id) ?? ""),
  } = config;

  return (a, b) => {
    const ao = toOrderNumber(getOrder(a));
    const bo = toOrderNumber(getOrder(b));
    const aHas = ao !== null;
    const bHas = bo !== null;
    if (aHas !== bHas) return aHas ? 1 : -1; // no-order first
    if (aHas && bHas) return ao - bo;        // numeric ascending
    const ay = getYear(a);
    const by = getYear(b);
    if (by !== ay) return by - ay;           // year desc
    return getId(a).localeCompare(getId(b));
  };
}

// ── Artwork config (preserves the legacy behaviour) ────────────────────────
function artworkOrderValue(order, orderKey) {
  if (order == null || (typeof order === "string" && order.trim() === "")) return null;
  if (typeof order === "object") return order[orderKey];
  return order; // legacy numeric/string single value
}

const artworkComparator = (orderKey) =>
  makeArchiveCompare({
    getOrder: (r) => artworkOrderValue(r && r.order, orderKey),
    getYear: (r) => yearParsers.firstFourDigits(r && r.year),
    getId: (r) => String((r && r.id) ?? (r && r._id) ?? ""),
  });

export function archiveCompare(a, b, { orderKey = "artist_page_order" } = {}) {
  return artworkComparator(orderKey)(a, b);
}

export function sortArchive(items, options) {
  return [...items].sort((a, b) => archiveCompare(a, b, options));
}
