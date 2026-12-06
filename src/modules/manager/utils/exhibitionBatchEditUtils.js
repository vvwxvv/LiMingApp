/**
 * exhibitionBatchEditUtils.js
 * Utilities for Exhibition model:
 *   id, title, subtitle, type, date_start, date_end, opening_date, year,
 *   venue, location, curator, organiser, participating_artists, caption,
 *   description, introduction[], press_release[], related_artwork[],
 *   related_artist[], cover_img_url, web_url, video_url, language,
 *   order, mark, status, updatedAt
 *
 *   related_artwork is a JSON object array: [{ title, order, mark }].
 *   It is intentionally EXCLUDED from the flat batch-edit table / CSV
 *   round-trip below — a nested object array can't be edited safely in a
 *   2-D grid, so title/order/mark are managed in the single-record form.
 */



// ── normalizeRow ──────────────────────────────────────────────────────────
export function normalizeRow(raw = {}) {
  return {
    id: raw.id ?? raw._id ?? `temp_${Date.now()}_${Math.random()}`,
    _id: raw._id ?? raw.id ?? null,
    isNew: raw.isNew ?? false,

    title: raw.title ?? "",
    subtitle: raw.subtitle ?? "",
    type: raw.type ?? "",
    date_start: raw.date_start ?? "",
    date_end: raw.date_end ?? "",
    opening_date: raw.opening_date ?? "",
    year: raw.year ?? "",
    venue: raw.venue ?? "",
    location: raw.location ?? "",
    curator: raw.curator ?? "",
    organiser: raw.organiser ?? "",
    participating_artists: raw.participating_artists ?? "",
    caption: raw.caption ?? "",
    description: raw.description ?? "",

    introduction: Array.isArray(raw.introduction)
      ? raw.introduction
      : raw.introduction
        ? [raw.introduction]
        : [],

    press_release: Array.isArray(raw.press_release)
      ? raw.press_release
      : raw.press_release
        ? [raw.press_release]
        : [],

    // 对象数组 [{ title, order, mark }]：是数组就原样保留，否则空数组。
    // 不做「非数组包成单元素数组」的兜底 —— 那会把脏值混进对象数组。
    related_artwork: Array.isArray(raw.related_artwork) ? raw.related_artwork : [],

    related_artist: Array.isArray(raw.related_artist)
      ? raw.related_artist
      : raw.related_artist
        ? [raw.related_artist]
        : [],

    cover_img_url: raw.cover_img_url ?? "",
    web_url: raw.web_url ?? "",
    video_url: raw.video_url ?? "",
    language: raw.language ?? "",
    order: raw.order ?? "",
    status: raw.status ?? "",
  };
}

// ── getExhibitionFieldGroups ──────────────────────────────────────────────
export const getExhibitionFieldGroups = (isCn) => {
  const groupKeyLabels = {
    basic: isCn ? "基础信息" : "Basic Info",
    dates: isCn ? "日期信息" : "Date Info",
    location: isCn ? "位置信息" : "Location",
    people: isCn ? "人员信息" : "People",
    content: isCn ? "内容" : "Content",
    relations: isCn ? "关联关系" : "Relations",
    links: isCn ? "链接" : "Links",
    classification: isCn ? "分类" : "Classification",
  };

  return {
    basic: ["title", "subtitle", "type", "year", "cover_img_url"],
    dates: ["date_start", "date_end", "opening_date"],
    location: ["venue", "location"],
    people: ["curator", "organiser", "participating_artists"],
    content: ["caption", "description", "introduction", "press_release"],
    // related_artwork 在单条表单里编辑，不进批量表格 —— 这里只保留可扁平编辑的
    // related_artist。
    relations: ["related_artist"],
    links: ["web_url", "video_url"],
    classification: ["language", "order", "status"],
    groupKeyLabels,
  };
};

// ── getExhibitionSchemaFields ─────────────────────────────────────────────
// 注：related_artwork（对象数组）不在此列 —— batch edit 不平铺编辑它。
export const getExhibitionSchemaFields = () => [
  { name: "title", labelKey: "title", label: "Title" },
  { name: "subtitle", labelKey: "subtitle", label: "Subtitle" },
  { name: "type", labelKey: "type", label: "Type" },
  { name: "date_start", labelKey: "dateStart", label: "Start Date" },
  { name: "date_end", labelKey: "dateEnd", label: "End Date" },
  { name: "opening_date", labelKey: "openingDate", label: "Opening Date" },
  { name: "year", labelKey: "year", label: "Year" },
  { name: "venue", labelKey: "venue", label: "Venue" },
  { name: "location", labelKey: "location", label: "Location" },
  { name: "curator", labelKey: "curator", label: "Curator" },
  { name: "organiser", labelKey: "organiser", label: "Organiser" },
  { name: "participating_artists", labelKey: "participatingArtists", label: "Participating Artists" },
  { name: "caption", labelKey: "caption", label: "Caption" },
  { name: "description", labelKey: "description", label: "Description" },
  { name: "introduction", labelKey: "introduction", label: "Introduction" },
  { name: "press_release", labelKey: "pressRelease", label: "Press Release" },
  { name: "related_artist", labelKey: "relatedGalleryArtist", label: "Related Gallery Artist" },
  { name: "cover_img_url", labelKey: "coverImageUrl", label: "Cover Image URL" },
  { name: "web_url", labelKey: "webUrl", label: "Web URL" },
  { name: "video_url", labelKey: "videoUrl", label: "Video URL" },
  { name: "language", labelKey: "language", label: "Language" },
  { name: "order", labelKey: "order", label: "Order" },
  { name: "status", labelKey: "status", label: "Status" },
];

// ── getExhibitionFieldTypes ───────────────────────────────────────────────
export const getExhibitionFieldTypes = () => ({
  // 普通字符串数组字段
  arrayFields: [
    "introduction",
    "press_release",
    "related_artist",
  ],
  // 对象数组字段 [{ title, order, mark }] —— 单条表单编辑，批量表格排除
  objectArrayFields: ["related_artwork"],
  multilineFields: ["caption", "description", "participating_artists"],
});

