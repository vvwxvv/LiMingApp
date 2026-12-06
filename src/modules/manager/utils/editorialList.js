/**
 * editorialList.js — the pure half of the shared manager list.
 *
 * Everything here is a plain function over plain data: no React, no DOM, no
 * config-specific knowledge. The UI (ManagerCollectionLayout.jsx) imports these,
 * so the rules for "what text does a field show", "how do rows sort" and
 * "which order position wins" are testable without rendering anything.
 *
 * Adding a collection never touches this file; adding a *rule* does.
 */

/** Bilingual entry `{ en, cn }` → the string for the active language. */
export const pick = (entry, isCn) => (entry ? (isCn ? entry.cn : entry.en) : "");

/** Scalar-or-array → array of truthy entries (a string stays one entry). */
export const toList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string" && value.trim()) return [value];
  return [];
};

/** Raw scalar-or-array values for filters that may point at arrays
 *  (tags, related titles, …). Booleans/numbers stay as-is. */
export const rawValues = (value) => {
  const list = Array.isArray(value) ? value : [value];
  return list.filter((entry) => entry !== null && entry !== undefined && entry !== "");
};

/** Resolve a config field, which may be a key or a `{ en, cn }` key pair. */
export const readField = (item, field, isCn) => {
  if (!item || !field) return "";
  const key = typeof field === "object" ? (isCn ? field.cn : field.en) : field;
  return item[key] ?? "";
};

/** Any cell value → display text. Arrays join with ", ", objects pick en/cn. */
export const asText = (value) => {
  if (value == null) return "";
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  if (typeof value === "object") return value.en ?? value.cn ?? "";
  return String(value);
};

/** "journal_article" → "Journal Article"; keeps CJK values untouched. */
export const formatType = (value) => {
  const str = asText(value).trim();
  if (!str) return "";
  if (/[\u4e00-\u9fa5]/.test(str)) return str;
  return str.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

/** Safe nested read: readNested(row, "order.artist_page_order"). */
export const readNested = (item, path) =>
  String(path || "")
    .split(".")
    .reduce((value, key) => (value == null ? value : value[key]), item);

/**
 * Order position. Supports the plain `order` string (about / series / …) and
 * the JSON object shape artwork/images use (`order.artist_page_order`).
 * Missing positions sort last.
 */
export const orderValue = (item, orderKey) => {
  const raw = readNested(item, orderKey || "order");
  if (raw === null || raw === undefined || String(raw).trim() === "") {
    return Number.MAX_SAFE_INTEGER;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
};

/** One value from a relation array. Legacy rows can hold objects
 *  (`[{ title, order, mark }]`); newer rows hold plain titles. */
export const relatedText = (value, rel) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") {
    const keys = rel?.keys || ["title", "name", "label", "en", "cn"];
    for (const key of keys) {
      const text = asText(value[key]);
      if (text) return text;
    }
    return asText(value);
  }
  return String(value);
};

/**
 * Compare two rows by a (possibly nested) field. Numbers compare numerically,
 * everything else alphabetically; empty values sort last in ascending order.
 */
export const compareByField = (a, b, field, direction = "asc", isCn = false) => {
  const av = readNested(a, field);
  const bv = readNested(b, field);
  const aText = String(av ?? "").trim();
  const bText = String(bv ?? "").trim();
  if (!aText && !bText) return 0;
  if (!aText) return 1;
  if (!bText) return -1;

  const aNum = Number(aText);
  const bNum = Number(bText);
  const bothNumeric = Number.isFinite(aNum) && Number.isFinite(bNum);
  const cmp = bothNumeric
    ? aNum - bNum
    : aText.localeCompare(bText, isCn ? "zh" : "en", { numeric: true });
  return direction === "desc" ? -cmp : cmp;
};

/** "example.com/a" → "https://example.com/a"; relative paths pass through. */
export const safeUrl = (value) => {
  if (!value) return "";
  const str = String(value).trim();
  if (/^(https?:)?\/\//i.test(str) || str.startsWith("/")) return str;
  return `https://${str}`;
};

/** Display host: strips protocol, leading www. and a trailing slash. */
export const hostOf = (value) =>
  String(value || "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");

/** Row identity: the local store uses `_id`, the API shape uses `id`. */
export const itemId = (item) => item?.id ?? item?._id;

/** "2024" / "-3.5" → true; used to decide numeric vs alphabetical grouping. */
export const isNumericKey = (value) => /^-?\d+(\.\d+)?$/.test(String(value).trim());
