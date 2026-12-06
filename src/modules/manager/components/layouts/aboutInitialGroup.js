/**
 * aboutInitialGroup — the "index by initial" (A–Z) system for the About page.
 *
 * Extracted from ManagerAboutLayout so the letter-index logic lives in one
 * readable place. The About layout decides whether to show it: artist websites
 * hide it entirely (a single artist has no A–Z spread, so the letter bar,
 * the "grouped A–Z" crumb and the initial group headings are all noise).
 */
export const INITIAL_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** First letter of an entry's name, uppercased; "#" when there is no name. */
export function initialOf(entry) {
  return (String(entry?.name || "").trim()[0] || "#").toUpperCase();
}

/** Group entries by initial (default), status, or nothing ("none"). */
export function groupEntries(list, groupBy) {
  const map = new Map();
  for (const p of list) {
    const key = groupBy === "none" ? "All entries" : groupBy === "status" ? p.status : initialOf(p);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  }
  return [...map.entries()];
}
