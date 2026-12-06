/**
 * URL slug: lowercase, whitespace to underscores, keep letters/numbers in any
 * script (CJK included), drop punctuation.
 */
export const slugify = (text) => {
  if (!text) return "";
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\p{L}\p{N}_-]/gu, "");
};
