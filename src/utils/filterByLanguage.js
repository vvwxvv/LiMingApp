/**
 * Filter items by language.
 *
 * The label alone is not trusted. A row stored as "EN" that actually holds
 * Chinese prose made the About page render a Chinese biography on the English
 * page once (and left the Chinese page with nothing to show): the filter was
 * right, the stored label was wrong.
 *
 * So: take the rows labelled for the current language, prefer the ones whose
 * text is really in that language, and fall back to the labelled set when none
 * match (a row with no prose at all, e.g. an image, must not disappear).
 * @param {Array} items - Array of data items with a `language` field.
 * @param {boolean} isCn - Whether to filter for Chinese.
 * @returns {Array} Filtered items.
 */
const LANGUAGE_TEXT = {
  // A single CJK character can be part of an English title (an artist's name);
  // two or more is prose.
  MIN_CJK_CHARS: 3,
  FIELDS: ["title", "subtitle", "caption", "description", "artist", "name"],
  LIST_FIELDS: ["introductions"],
};

function textOf(item) {
  const parts = [];
  for (const field of LANGUAGE_TEXT.FIELDS) {
    const value = item[field];
    if (typeof value === "string") parts.push(value);
  }
  for (const field of LANGUAGE_TEXT.LIST_FIELDS) {
    const value = item[field];
    if (Array.isArray(value)) parts.push(value.filter((v) => typeof v === "string").join(" "));
  }
  return parts.join(" ");
}

export function cjkCount(item) {
  if (!item) return 0;
  return (textOf(item).match(/[\u4e00-\u9fff]/g) || []).length;
}

export function textIsChinese(item) {
  return cjkCount(item) >= LANGUAGE_TEXT.MIN_CJK_CHARS;
}

export function filterByLanguage(items, isCn) {
  if (!Array.isArray(items)) return [];
  const wantCn = Boolean(isCn);
  const targetLang = wantCn ? "CN" : "EN";
  const usable = items.filter(Boolean);
  const isLabelled = (item) => (item.language || "").toUpperCase() === targetLang;
  const textMatches = (item) => textIsChinese(item) === wantCn;

  // Label and text agree: the normal case, and the only one that can be fully
  // trusted. Then the text alone (a mislabelled row still belongs on the page
  // where its language is spoken). Then the label alone, so a row with no prose
  // (an image, a video) never vanishes from the list it was assigned to.
  const both = usable.filter((item) => isLabelled(item) && textMatches(item));
  if (both.length) return both;
  const byText = usable.filter(textMatches);
  if (byText.length) return byText;
  return usable.filter(isLabelled);
}
