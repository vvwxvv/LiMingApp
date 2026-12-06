/**
 * Which collections may be read anonymously.
 *
 * Default is DENY: a collection that is not listed here requires a session
 * for both the list and the single-item route. Add to this list only for
 * content the public site actually renders.
 */
const PUBLIC_READ_COLLECTIONS = [
  "about",
  "artist-contact",
  "artwork",
  "bibliography",
  "event",
  "exhibition",
  "image",
  "meta",
  "resume",
  "series",
  "video",
  "web",
  "writing",
];

const norm = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const PUBLIC = new Set(PUBLIC_READ_COLLECTIONS.map(norm));

export function isPublicReadCollection(name) {
  return PUBLIC.has(norm(name));
}
