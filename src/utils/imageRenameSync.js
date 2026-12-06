// utils/imageRenameSync.js
// ---------------------------------------------------------------------------
// RENAME PROPAGATION: keep images linked when a record's title changes.
//
// The image <-> record link is a TITLE join (image.tag_en / tag_cn == record
// title). When a user renames an artwork / event / exhibition, every image that
// pointed at the old title would silently stop matching (an "orphan" link).
// This helper runs inside each record collection's beforeUpdate hook and
// rewrites those images to the new title.
//
// SAFETY RULES (deliberately conservative):
//   1. Only fires when the title actually changed.
//   2. Title-based rewrite is SKIPPED when the OLD title is duplicated in the
//      collection (we cannot know which image belongs to which same-titled
//      record). Those cases are left for the link-check page to fix by hand.
//   3. Images that carry a precise ref_id are always updated (ref_id removes
//      the ambiguity), regardless of rule 2.
//
// WHY in beforeUpdate (not afterUpdate): beforeUpdate receives the OLD doc, so
// we still know the old title. The tiny risk is that the image rewrite runs
// just before the record write; if that write then failed, the link-check page
// would flag the result and it is one click to fix.
//
// HOW TO ADJUST
//   - The normalization here MUST match utils/imageLinkAudit.js and the site's
//     join (trim + lowercase + collapse whitespace).
// ---------------------------------------------------------------------------
import { getDb } from '@/app/api/_lib/mongo';

const IMAGE_COLLECTION = 'Image';

const normalize = (value) =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * @param {object} p
 * @param {string} p.collectionName  the record collection ('Artwork' | 'Event' | 'Exhibition')
 * @param {string} p.recordId        the record _id being renamed
 * @param {string} p.oldTitle        the record's previous title
 * @param {string} p.newTitle        the record's new title (raw, may be untrimmed)
 * @param {string} p.language        'EN' | 'CN'  -> which tag field to rewrite
 */
export async function syncImageTagsOnTitleRename({ collectionName, recordId, oldTitle, newTitle, language }) {
  const cleanNew = newTitle === undefined ? undefined : String(newTitle).trim();
  if (cleanNew === undefined || cleanNew === '' || cleanNew === oldTitle) {
    return { changed: false };
  }

  const tagField = String(language || '').toUpperCase() === 'CN' ? 'tag_cn' : 'tag_en';

  try {
    const db = await getDb();
    const imageCol = db.collection(IMAGE_COLLECTION);

    // 1. Precise path: images that stored ref_id === this record. Always safe.
    const refResult = await imageCol.updateMany(
      { ref_id: String(recordId) },
      { $set: { [tagField]: cleanNew } }
    );

    // 2. Legacy path: images with no ref_id that matched by title. Only safe
    //    when the OLD title is unique (no other record shares it).
    let byTitle = 0;
    let ambiguous = false;
    const rows = await db.collection(collectionName).find({}).toArray();
    const dup = rows.some(
      (r) =>
        normalize(r?.title) === normalize(oldTitle) &&
        String(r?._id || r?.id || '') !== String(recordId)
    );
    if (dup) {
      ambiguous = true;
    } else {
      const imgs = await imageCol.find({}).toArray();
      for (const img of imgs) {
        if (normalize(img?.[tagField]) === normalize(oldTitle)) {
          await imageCol.updateOne({ _id: img._id }, { $set: { [tagField]: cleanNew } });
          byTitle += 1;
        }
      }
    }

    return { changed: true, byRef: refResult?.modifiedCount || 0, byTitle, ambiguous };
  } catch (err) {
    // A propagation failure must never break the record save.
    console.error('[imageRenameSync] failed:', err?.message || err);
    return { changed: false, error: String(err?.message || err) };
  }
}
