// Exhibition ↔ Artwork related-data matching, extracted from
// useExhibitionDetailData so the bidirectional resolution is unit-tested.
import { getArtworkOrder, hasArtworkOrder, compareByYearThenTitle } from "./artworkOrder.js";

const normalizeTitle = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const orderValue = (v) => { const n = Number(v); return Number.isFinite(n) ? n : Infinity; };

export function matchExhibitionArtworks(exhibition, artworks) {
  if (!exhibition || !Array.isArray(artworks) || !artworks.length) return [];
  const exhibitionTitleKey = normalizeTitle(exhibition.title);
  const relatedSource =
    Array.isArray(exhibition.related_artwork) && exhibition.related_artwork.length
      ? exhibition.related_artwork
      : toArray(exhibition.related_artwork_title);
  const relatedMap = new Map();
  for (const entry of toArray(relatedSource)) {
    const isObj = entry && typeof entry === "object";
    const title = isObj ? entry.title : entry;
    const key = normalizeTitle(title);
    if (!key || relatedMap.has(key)) continue;
    relatedMap.set(key, { order: isObj ? entry.order : undefined });
  }
  const seen = new Set();
  const result = [];
  for (const aw of artworks) {
    if (!aw) continue;
    const id = aw.id || aw._id;
    if (id && seen.has(id)) continue;
    const artworkTitleKey = normalizeTitle(aw.title);
    const relatedMeta = artworkTitleKey && relatedMap.has(artworkTitleKey) ? relatedMap.get(artworkTitleKey) : null;
    const matchesFromExhibitionSide = !!relatedMeta;
    const matchesFromArtworkSide = !!exhibitionTitleKey && toArray(aw.related_exhibition).some((t) => normalizeTitle(t) === exhibitionTitleKey);
    if (matchesFromExhibitionSide || matchesFromArtworkSide) {
      if (id) seen.add(id);
      result.push({ ...aw, related_order: relatedMeta?.order });
    }
  }
  result.sort((a, b) => {
    const aPage = hasArtworkOrder(a, "exhibition_page_order");
    const bPage = hasArtworkOrder(b, "exhibition_page_order");
    if (aPage && bPage) {
      const d = Number(getArtworkOrder(a, "exhibition_page_order")) - Number(getArtworkOrder(b, "exhibition_page_order"));
      if (d) return d;
    } else if (aPage !== bPage) {
      return aPage ? -1 : 1;
    }
    const oa = orderValue(a.related_order);
    const ob = orderValue(b.related_order);
    if (oa !== ob) return oa - ob;
    return compareByYearThenTitle(a, b);
  });
  return result;
}
