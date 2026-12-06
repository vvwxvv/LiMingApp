// artworkOrderGroups.js — pure grouping for the artwork order page.
// Self-contained: takes works + a group dimension + the active order key and
// returns ordered, labelled groups. No React, no state — easy to read and test.

import { getArtworkOrder } from "@/utils/artworkOrder";

const normalize = (v) => String(v ?? "").trim();
const keyOf = (v) => normalize(v).toLowerCase();

/** Position for the active order key (Infinity = not yet ordered). */
const rank = (item, orderKey) => {
  const n = Number(getArtworkOrder(item, orderKey));
  return Number.isFinite(n) && n > 0 ? n : Infinity;
};
const yearOf = (item) => {
  const n = Number(String(item?.year ?? "").replace(/[^d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Which bucket a work belongs to, for the chosen dimension. */
function fieldOf(item, groupBy) {
  if (groupBy === "year") return String(item?.year ?? "").trim();
  if (groupBy === "type") return normalize(item?.type);
  if (groupBy === "series") return normalize(item?.series);
  if (groupBy === "letter") {
    const t = normalize(item?.title);
    return t ? t.charAt(0).toUpperCase() : "";
  }
  return normalize(item?.artist); // fallback (single-artist sites never select this)
}

/** Build ordered groups: [{ key, label, items[] }]. */
export function buildOrderGroups(works, groupBy, orderKey, ungroupedLabel) {
  const buckets = new Map();
  for (const item of works) {
    const value = fieldOf(item, groupBy);
    const key = value ? (groupBy === "letter" ? value : keyOf(value)) : "__ungrouped__";
    if (!buckets.has(key)) buckets.set(key, { key, label: value || ungroupedLabel, items: [] });
    buckets.get(key).items.push(item);
  }

  const list = [...buckets.values()];

  // Within a group: ordered works first (ascending), then newest year, then title.
  for (const g of list) {
    g.items = [...g.items].sort((a, b) => {
      const av = rank(a, orderKey), bv = rank(b, orderKey);
      if (av !== bv) return av - bv;
      const ay = yearOf(a), by = yearOf(b);
      if (ay !== by) return by - ay;
      return String(a?.title || "").localeCompare(String(b?.title || ""));
    });
  }

  // Groups: ungrouped last; years newest-first; otherwise A→Z.
  list.sort((a, b) => {
    if (a.key === "__ungrouped__") return 1;
    if (b.key === "__ungrouped__") return -1;
    if (groupBy === "year") return yearOf({ year: b.label }) - yearOf({ year: a.label });
    return a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: "base" });
  });

  return list;
}
