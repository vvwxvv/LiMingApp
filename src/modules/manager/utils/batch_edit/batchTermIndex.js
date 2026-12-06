/**
 * batchTermIndex.js — one term, two languages.
 *
 * `meta.formTypes` already holds the site's own bilingual vocabulary:
 *
 *   { artwork: [{ label_en: "Video", label_cn: "录像" }, …],
 *     image:   [{ value: "artist_portrait", label: "艺术家肖像 / Artist Portrait" }, …] }
 *
 * The batch filters and group headers use it so a `type` reads as "Video" on the
 * English page and "录像" on the Chinese one, and so both spellings are the SAME
 * filter value (`KeyOf("录像") → "Video"`) instead of two halves of one list.
 *
 * Anything the dictionary does not know passes through unchanged.
 */

const norm = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const lower = (v) => norm(v).toLowerCase();
const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

/** "艺术家肖像 / Artist Portrait" → { cn, en } (order-agnostic). */
function splitBilingualLabel(label) {
  const parts = String(label ?? "").split(" / ").map(norm).filter(Boolean);
  if (parts.length !== 2) return null;
  const cjk = parts.find((p) => CJK_RE.test(p));
  const latin = parts.find((p) => !CJK_RE.test(p));
  return cjk && latin ? { cn: cjk, en: latin } : null;
}

/** Collect every EN/CN pair the meta form types declare. */
function collectPairs(formTypes) {
  const pairs = [];
  for (const list of Object.values(formTypes || {})) {
    for (const entry of Array.isArray(list) ? list : []) {
      if (!entry || typeof entry !== "object") continue;
      let en = norm(entry.label_en);
      let cn = norm(entry.label_cn);
      if ((!en || !cn) && entry.label) {
        const split = splitBilingualLabel(entry.label);
        if (split) {
          en = en || split.en;
          cn = cn || split.cn;
        }
      }
      if (en && cn && en !== cn) pairs.push({ en, cn });
    }
  }
  return pairs;
}

/**
 * @param {object} formTypes  `meta.formTypes`
 * @returns {{ keyOf: (v: string) => string, labelFor: (v: string, o?: object) => string, pairs: Array }}
 */
export function buildTermIndex(formTypes) {
  const alias = new Map(); // lowercased term -> canonical (English) key
  const labelByKey = new Map(); // canonical key -> "EN / CN"

  for (const { en, cn } of collectPairs(formTypes)) {
    const key = en;
    if (alias.has(lower(en)) || alias.has(lower(cn))) continue;
    alias.set(lower(en), key);
    alias.set(lower(cn), key);
    labelByKey.set(key, `${en} / ${cn}`);
  }

  const keyOf = (value) => {
    const clean = norm(value);
    if (!clean) return "";
    return alias.get(lower(clean)) || clean;
  };

  const labelFor = (value, { lang, single } = {}) => {
    const key = keyOf(value);
    if (!key) return "";
    const label = labelByKey.get(key);
    if (!label) return key;
    const [en, cn] = label.split(" / ");
    if (single) return lang === "cn" ? cn || en : en || cn;
    return lang === "cn" ? `${cn} / ${en}` : label;
  };

  return { keyOf, labelFor, pairs: collectPairs(formTypes) };
}

