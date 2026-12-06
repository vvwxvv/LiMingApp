// utils/imageRefResolver.js
// ---------------------------------------------------------------------------
// IMAGE -> RECORD "ref_id" resolver (server-side, read-only lookups only).
//
// WHY THIS EXISTS
//   The image <-> artwork/event/exhibition link is a TITLE join: an image stores
//   tag_en / tag_cn (the record title) + tag_source (which collection). Titles
//   are human-readable and survive export/re-import, so they stay the SOURCE OF
//   TRUTH. But titles can be renamed (breaks the link) or duplicated (ambiguous).
//   To make the link PRECISE without giving up the title key, we ALSO store an
//   OPTIONAL accelerator field ref_id = the record _id.
//
//     - ref_id present  -> precise (rename-proof, duplicate-proof)
//     - ref_id absent   -> graceful fallback to title matching (today's behaviour)
//
//   ref_id is computed HERE at image save time, from the submitted tags, and ONLY
//   when the lookup is unambiguous (exactly one matching record). We never guess
//   when a title is duplicated.
//
// HOW TO ADJUST
//   - Add a new linkable source: extend SOURCE_TO_COLLECTION below + the matching
//     TAG_SOURCE_REGISTRY value, and make sure that collection has a title field.
//   - The normalization here MUST match the site's join (trim + lowercase +
//     collapse whitespace). Change one, change the other.
// ---------------------------------------------------------------------------
import { getDb } from '@/app/api/_lib/mongo';

const normalize = (value) =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

// image.tag_source (numeric, from TAG_SOURCE_REGISTRY) -> Mongo collection name.
// Only the image-bearing, linkable collections are listed.
const SOURCE_TO_COLLECTION = {
  1: 'Artwork',
  2: 'Event',
  6: 'Exhibition',
};

/**
 * Resolve the (optional) ref_id for an image from its tags.
 *
 * @param {object} img  { tag_en, tag_cn, tag_source, ... }
 * @returns {Promise<string|undefined>}  the record _id, or undefined when the
 *   lookup is empty or ambiguous. Never throws: a failed lookup just means
 *   "no ref_id", so the image still saves with title-only linking.
 */
export async function resolveImageRefId(img = {}) {
  const collectionName = SOURCE_TO_COLLECTION[parseInt(img?.tag_source, 10)];
  if (!collectionName) return undefined;

  // Prefer tag_en as the primary reference, then tag_cn.
  const tags = [img?.tag_en, img?.tag_cn].map((t) => normalize(t)).filter(Boolean);
  if (!tags.length) return undefined;

  try {
    const db = await getDb();
    const collection = db.collection(collectionName);
    // NOTE: loads the whole collection and filters in JS so the normalization
    // matches the site's exactly. Collections are small (hundreds of rows); if
    // they ever grow, add a normalised-title index and query directly.
    const rows = await collection.find({}).toArray();
    for (const tag of tags) {
      const matches = rows.filter((r) => normalize(r?.title) === tag);
      if (matches.length === 1) {
        return String(matches[0]._id || matches[0].id || '');
      }
    }
    return undefined;
  } catch (err) {
    // A resolver failure must never block saving an image.
    console.error('[imageRefResolver] lookup failed:', err?.message || err);
    return undefined;
  }
}
