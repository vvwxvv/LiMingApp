/**
 * targetIndex.js - turn the three record lists into one pickable index.
 *
 * Batch image upload writes ONE tag pair onto every image, so the picker has to
 * answer three questions quickly: which kind of record, which record, and what
 * text lands in tag_en / tag_cn.
 *
 * Records here are language-specific (an EN artwork row and a CN artwork row are
 * different documents with different _id), so both sides are carried through:
 * a row fills the side that matches its language and leaves the other blank for
 * the editor to complete in the picker.
 */

export const KINDS = {
  artwork: { en: "Artwork", cn: "作品", type: "artwork_image" },
  exhibition: { en: "Exhibition", cn: "展览", type: "exhibition_view" },
  event: { en: "Event", cn: "活动", type: "exhibition_view" },
};

const CJK = /[\u3400-\u9fff]/;

const clean = (value) => String(value ?? "").trim();

/** Which language column a record's title belongs to. */
function sides(row) {
  const title = clean(row?.title);
  const lang = clean(row?.language).toUpperCase();
  const en = clean(row?.title_en);
  const cn = clean(row?.title_cn);
  if (en || cn) return { titleEn: en || title, titleCn: cn || title };
  if (lang === "CN") return { titleEn: "", titleCn: title };
  if (lang === "EN") return { titleEn: title, titleCn: "" };
  return CJK.test(title) ? { titleEn: "", titleCn: title } : { titleEn: title, titleCn: "" };
}

export function buildTargets({ artworks = [], exhibitions = [], events = [] } = {}) {
  const list = [];
  const push = (kind, rows) => {
    for (const row of Array.isArray(rows) ? rows : []) {
      const { titleEn, titleCn } = sides(row);
      const title = titleEn || titleCn;
      if (!title) continue;
      const year = clean(row?.year) || clean(row?.date_start).slice(0, 4);
      list.push({
        key: kind + ":" + (row.id || row._id || title),
        kind,
        title,
        titleEn,
        titleCn,
        year,
        type: KINDS[kind].type,
        subtitle: [clean(row?.artist) || clean(row?.venue), year].filter(Boolean).join(" · "),
      });
    }
  };
  push("artwork", artworks);
  push("exhibition", exhibitions);
  push("event", events);
  return list;
}

export const GROUP_BY = [
  { value: "kind", en: "Kind", cn: "类别" },
  { value: "title", en: "Title", cn: "标题" },
  { value: "year", en: "Year", cn: "年份" },
];

const bucketOf = (item, groupBy) => {
  if (groupBy === "year") return item.year || "—";
  if (groupBy === "title") {
    const first = (item.title || "#").trim().charAt(0).toUpperCase();
    return CJK.test(first) ? "#" : first;
  }
  return item.kind;
};

const bucketLabel = (bucket, groupBy, isCn) =>
  groupBy === "kind" ? KINDS[bucket][isCn ? "cn" : "en"] : bucket;

/** Group a flat, already-filtered list into ordered sections. */
export function groupTargets(items, groupBy, isCn) {
  const map = new Map();
  for (const item of items) {
    const bucket = bucketOf(item, groupBy);
    if (!map.has(bucket)) map.set(bucket, []);
    map.get(bucket).push(item);
  }
  const keys = [...map.keys()].sort((a, b) => {
    if (groupBy === "year") return String(b).localeCompare(String(a));
    return String(a).localeCompare(String(b), isCn ? "zh-CN" : "en");
  });
  return keys.map((key) => ({ key, label: bucketLabel(key, groupBy, isCn), items: map.get(key) }));
}
