/**
 * Which About row is "the gallery's about"?
 *
 * The page assumes one gallery-level entry plus optional artist profiles. The
 * original rule ("artist is empty") is a good signal but not always present:
 * the current store has two rows and both name the artist, which made /contact
 * render "No about data available" while the About page still had a bio.
 *
 * Rule: an explicit empty-artist row wins; otherwise the first row. An empty
 * page is never the right answer when data exists.
 */
export function pickGalleryAbout(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const explicit = rows.find((row) => !row?.artist || String(row.artist).trim() === "");
  return explicit || rows[0] || null;
}
