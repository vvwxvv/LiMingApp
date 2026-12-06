// utils/imageLinkAudit.js
// ---------------------------------------------------------------------------
// IMAGE LINK HEALTH AUDIT  (read-only: never writes, never changes data)
//
// WHAT THIS ANSWERS
//   "Does every image's tag still resolve to a real artwork/event/exhibition
//   record, using the SAME join the public site uses?"
//
// THE LINK MODEL (context for anyone reading this later)
//   An image links to a record via a TITLE join:
//     image.tag_en / image.tag_cn  =  the record's title (in EN / CN)
//     image.tag_source             =  which collection (1 artwork, 2 event,
//                                     6 exhibition)
//   The site matches with normalize(image.tag) === normalize(record.title).
//
//   Titles are the SOURCE OF TRUTH (they survive export/re-import and are
//   human-readable). Separately, an OPTIONAL ref_id (the record _id) is stored
//   on images as a PRECISE accelerator when it can be resolved unambiguously
//   (see utils/imageRefResolver.js). ref_id is never required: when it is
//   missing, everything falls back to title matching.
//
// CLASSIFICATIONS (per image, against its tag_source collection)
//   1. duplicates   - a normalized title appears more than once in a collection
//                     (a collision waiting to happen).
//   2. orphans      - neither tag_en nor tag_cn matches any record (the link is
//                     fully broken, typically after a rename or delete).
//   3. ambiguous    - a single tag matches MORE than one record (duplicate
//                     titles actually colliding right now).
//   4. halfLinked   - one language tag matches, the other is empty/missing
//                     (image only shows on one language's page).
//   5. staleRefs    - ref_id resolves to a record whose CURRENT title no longer
//                     equals the image's stored tag (the record was renamed;
//                     this is the precise, by-id version of "orphan").
//
// HOW TO ADJUST
//   - Add a new linkable source: extend SOURCE_TO_KEY (and the matching
//     TAG_SOURCE_REGISTRY value in the form config).
//   - The normalization MUST stay in sync with the site join and
//     utils/imageRefResolver.js (trim + lowercase + collapse whitespace).
// ---------------------------------------------------------------------------

const normalize = (value) =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

// image.tag_source (numeric, TAG_SOURCE_REGISTRY) -> collection key.
const SOURCE_TO_KEY = { 1: 'artwork', 2: 'event', 6: 'exhibition' };

const recordId = (r) => String((r && (r.id || r._id)) || '');

/**
 * @param {object} p
 * @param {Array}  p.images       image docs: { id, tag_en, tag_cn, tag_source, type, img_url, ref_id? }
 * @param {object} p.collections  { artwork: [...], event: [...], exhibition: [...] }
 *                                each record: { id, title, year, language }
 */
export function auditImageLinks({ images = [], collections = {} }) {
  // titleIndex[collectionKey][normalizedTitle] = [record, ...]
  const titleIndex = {};
  // refIndex[collectionKey][recordId] = record   (for precise ref_id lookups)
  const refIndex = {};

  for (const key of Object.keys(collections)) {
    const tMap = {};
    const rMap = {};
    for (const r of collections[key] || []) {
      const t = normalize(r && r.title);
      if (t) {
        if (!tMap[t]) tMap[t] = [];
        tMap[t].push(r);
      }
      const rid = recordId(r);
      if (rid) rMap[rid] = r;
    }
    titleIndex[key] = tMap;
    refIndex[key] = rMap;
  }

  // 1) duplicate titles inside each collection
  const duplicates = [];
  for (const key of Object.keys(titleIndex)) {
    for (const t of Object.keys(titleIndex[key])) {
      const recs = titleIndex[key][t];
      if (recs.length > 1) {
        duplicates.push({
          collection: key,
          title: recs[0].title,
          count: recs.length,
          records: recs.map((r) => ({ id: recordId(r), title: r.title, year: r.year, language: r.language })),
        });
      }
    }
  }

  // 2) per-image classification
  const orphans = [];
  const ambiguous = [];
  const halfLinked = [];
  const staleRefs = [];

  for (const img of images || []) {
    const srcKey = SOURCE_TO_KEY[parseInt(img.tag_source, 10)];
    if (!srcKey) continue; // none / custom tag

    const tagEn = img.tag_en || '';
    const tagCn = img.tag_cn || '';
    if (!tagEn.trim() && !tagCn.trim()) continue;

    const tMap = titleIndex[srcKey] || {};
    const matchesFor = (tag) => {
      const t = normalize(tag);
      return t ? tMap[t] || [] : [];
    };
    const enMatches = matchesFor(tagEn);
    const cnMatches = matchesFor(tagCn);
    const enHit = enMatches.length > 0;
    const cnHit = cnMatches.length > 0;
    const tag = img.tag_en || img.tag_cn;

    if (enMatches.length > 1 || cnMatches.length > 1) {
      const recs = enMatches.length > 1 ? enMatches : cnMatches;
      ambiguous.push({
        image: img,
        tag,
        records: recs.map((r) => ({ id: recordId(r), title: r.title, year: r.year })),
      });
    } else if (!enHit && !cnHit) {
      orphans.push({ image: img, tag });
    } else if (enHit !== cnHit) {
      halfLinked.push({
        image: img,
        tag,
        hit: enHit ? 'en' : 'cn',
        missing: enHit ? 'cn' : 'en',
      });
    }

    // 5) precise stale check by ref_id (independent of the title join above)
    const refId = img.ref_id ? String(img.ref_id) : '';
    if (refId) {
      const rec = (refIndex[srcKey] || {})[refId];
      if (rec) {
        const lang = String(rec.language || '').toUpperCase();
        const tagField = lang === 'CN' ? 'tag_cn' : 'tag_en';
        const stored = img[tagField] || '';
        if (normalize(stored) !== normalize(rec.title)) {
          staleRefs.push({
            image: img,
            tag: stored,
            record: { id: recordId(rec), title: rec.title, year: rec.year, language: rec.language },
            field: tagField,
          });
        }
      }
    }
  }

  return {
    totalImages: (images || []).length,
    duplicates,
    orphans,
    ambiguous,
    halfLinked,
    staleRefs,
    summary: {
      duplicateGroups: duplicates.length,
      orphans: orphans.length,
      ambiguous: ambiguous.length,
      halfLinked: halfLinked.length,
      staleRefs: staleRefs.length,
    },
  };
}
