// Canonical group types for manager collections (resume, exhibition, ...).
//
// Why this file exists: the same type is written differently per language and per
// import (EN rows say "EXPERIENCES", CN rows say "工作经历"). Matching on the raw
// string would drop every row into an "unknown" bucket, so all comparisons go
// through normalizeTypeKey() and all labels through labelForType().

export const GROUP_TYPES = [
  { key: "solo", en: "Solo Exhibition", cn: "个展", aliases: ["solo", "soloshow", "solo exhibition"] },
  { key: "group", en: "Group Exhibition", cn: "群展", aliases: ["group", "groupshow", "group exhibition"] },
  { key: "experiences", en: "Experiences", cn: "工作经历", aliases: ["experiences", "experience", "工作经历", "经历"] },
  { key: "education", en: "Educational Background", cn: "教育背景", aliases: ["educational background", "education", "教育背景", "教育"] },
  { key: "publications", en: "Publications", cn: "出版", aliases: ["publications", "publication", "出版", "出版物"] },
  { key: "award", en: "Award", cn: "获奖", aliases: ["award", "awards", "获奖", "奖项"] },
  { key: "exhibitions", en: "Exhibitions", cn: "展览", aliases: ["exhibitions", "exhibition", "展览"] },
];

export const DEFAULT_GROUP_ORDER = GROUP_TYPES.map((t) => t.key);

const norm = (v) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");

/** Canonical key for a stored type value, or null when it is not in the table. */
export function normalizeTypeKey(value) {
  const n = norm(value);
  if (!n) return null;
  for (const t of GROUP_TYPES) {
    if (n === norm(t.key) || n === norm(t.en) || n === norm(t.cn)) return t.key;
    if (t.aliases.some((a) => norm(a) === n)) return t.key;
  }
  return null;
}

/** Display label for the current language; unknown values pass through untouched. */
export function labelForType(value, isCn) {
  const key = normalizeTypeKey(value);
  if (!key) return String(value ?? "");
  const t = GROUP_TYPES.find((x) => x.key === key);
  return isCn ? t.cn : t.en;
}

/** Value to STORE for a canonical key, in the current language. */
export function storeValueForType(key, isCn) {
  const t = GROUP_TYPES.find((x) => x.key === key);
  return t ? (isCn ? t.cn : t.en) : String(key ?? "");
}

/** Group order from Meta, unknown keys appended in data order. */
export function orderKeys(keys, savedOrder) {
  const known = Array.isArray(savedOrder) ? savedOrder.filter((k) => keys.includes(k)) : [];
  const rest = keys.filter((k) => !known.includes(k));
  return [...known, ...rest];
}
