import { archiveCompare } from "../utils/archiveSort.js";

/**
 * applyCollectionView — the pure filter / search / sort / group rule shared by
 * every manager archive. Extracted from ArtworkArchive so all collections use
 * one rule (no per-page copies). No React here.
 *
 * rows   : normalized records ({ id, title, artist, type, series, year, cover, ord, ... })
 * view   : { query, order, groupBy, fType, fSeries, fYear, fCover }
 * config : { search?: string[] }  — field names to search (defaults artwork)
 */
export function applyCollectionView(rows = [], view = {}, config = {}) {
  const {
    query = "",
    order = "site",
    groupBy = "year",
    fType = "all",
    fSeries = "all",
    fYear = "all",
    fCover = "all",
  } = view;
  const searchKeys = config.search || ["title", "artist", "type", "series", "year", "no"];

  const ql = String(query).trim().toLowerCase();
  const filtered = rows.filter((w) => {
    if (ql && !searchKeys.map((k) => w[k]).join(" ").toLowerCase().includes(ql)) return false;
    if (fType !== "all" && w.type !== fType) return false;
    if (fSeries !== "all" && w.series !== fSeries) return false;
    if (fYear !== "all" && String(w.year) !== fYear) return false;
    if (fCover !== "all") {
      const has = !!w.cover;
      if (fCover === "with" ? !has : has) return false;
    }
    return true;
  });

  const by = {
    site: archiveCompare,
    new: (a, b) => b.year - a.year || a.id - b.id,
    old: (a, b) => a.year - b.year || a.id - b.id,
    az: (a, b) => String(a.title).localeCompare(String(b.title)),
  };
  const sorted = by[order] ? [...filtered].sort(by[order]) : filtered;

  const gm = new Map();
  sorted.forEach((w) => {
    const k =
      groupBy === "none"
        ? "All works"
        : groupBy === "year"
        ? String(w.year)
        : String(w[groupBy] || "—");
    if (!gm.has(k)) gm.set(k, []);
    gm.get(k).push(w);
  });

  return { filtered, list: sorted, groups: [...gm.entries()] };
}
