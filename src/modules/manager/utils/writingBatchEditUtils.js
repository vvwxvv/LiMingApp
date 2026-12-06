/**
 * writingBatchEditUtils.js
 * Utilities for Writing model:
 *   id, cover_img_url, author, title, subtitle, summary, keywords, category,
 *   type, year, paragraphs[], caption, status, mark, tag, language,
 *   createdAt, updatedAt
 */



// ── normalizeRow ──────────────────────────────────────────────────────────
export function normalizeRow(raw = {}) {
  return {
    id: raw.id ?? raw._id ?? `temp_${Date.now()}_${Math.random()}`,
    _id: raw._id ?? raw.id ?? null,
    isNew: raw.isNew ?? false,

    cover_img_url: raw.cover_img_url ?? "",
    author: raw.author ?? "",
    title: raw.title ?? "",
    subtitle: raw.subtitle ?? "",
    summary: raw.summary ?? "",
    keywords: raw.keywords ?? "",
    category: raw.category ?? "",
    type: raw.type ?? "",
    year: raw.year ?? "",

    paragraphs: Array.isArray(raw.paragraphs)
      ? raw.paragraphs
      : raw.paragraphs
        ? [raw.paragraphs]
        : [],

    caption: raw.caption ?? "",
    status: raw.status ?? "",
    tag: raw.tag ?? "",
    language: raw.language ?? "",
  };
}

// ── getWritingFieldGroups ─────────────────────────────────────────────────
export const getWritingFieldGroups = (isCn) => {
  const groupKeyLabels = {
    core: isCn ? "核心信息" : "Core Info",
    meta: isCn ? "元数据" : "Metadata",
    content: isCn ? "内容" : "Content",
    classification: isCn ? "分类" : "Classification",
  };

  return {
    core: ["author", "title", "subtitle", "cover_img_url"],
    meta: ["year", "category", "type", "keywords", "summary"],
    content: ["paragraphs", "caption"],
    classification: ["language", "status", "tag"],
    groupKeyLabels,
  };
};

// ── getWritingSchemaFields ────────────────────────────────────────────────
export const getWritingSchemaFields = () => [
  { name: "cover_img_url", labelKey: "coverImageUrl", label: "Cover Image URL" },
  { name: "author", labelKey: "author", label: "Author" },
  { name: "title", labelKey: "title", label: "Title" },
  { name: "subtitle", labelKey: "subtitle", label: "Subtitle" },
  { name: "summary", labelKey: "summary", label: "Summary" },
  { name: "keywords", labelKey: "keywords", label: "Keywords" },
  { name: "category", labelKey: "category", label: "Category" },
  { name: "type", labelKey: "type", label: "Type" },
  { name: "year", labelKey: "year", label: "Year" },
  { name: "paragraphs", labelKey: "paragraphs", label: "Paragraphs" },
  { name: "caption", labelKey: "caption", label: "Caption" },
  { name: "status", labelKey: "status", label: "Status" },
  { name: "tag", labelKey: "tag", label: "Tag" },
  { name: "language", labelKey: "language", label: "Language" },
];

// ── getWritingFieldTypes ──────────────────────────────────────────────────
export const getWritingFieldTypes = () => ({
  arrayFields: ["paragraphs"],
  multilineFields: ["caption", "summary"],
});

