/**
 * webBatchEditUtils.js
 * Utilities for Web model:
 *   id, web_url, tag_en, tag_cn, type, caption_en, caption_cn,
 *   mark, tag_source, order, updatedAt
 */



// ── normalizeRow ──────────────────────────────────────────────────────────
export function normalizeRow(raw = {}) {
  return {
    id: raw.id ?? raw._id ?? `temp_${Date.now()}_${Math.random()}`,
    _id: raw._id ?? raw.id ?? null,
    isNew: raw.isNew ?? false,

    web_url: raw.web_url ?? "",
    tag_en: raw.tag_en ?? "",
    tag_cn: raw.tag_cn ?? "",
    type: raw.type ?? "",
    caption_en: raw.caption_en ?? "",
    caption_cn: raw.caption_cn ?? "",
    tag_source: raw.tag_source ?? "",
    order: raw.order ?? "",
  };
}

// ── getWebFieldGroups ─────────────────────────────────────────────────────
export const getWebFieldGroups = (isCn) => {
  const groupKeyLabels = {
    core: isCn ? "核心信息" : "Core Info",
    content: isCn ? "内容" : "Content",
    classification: isCn ? "分类" : "Classification",
  };

  return {
    core: ["web_url", "tag_en", "tag_cn", "type"],
    content: ["caption_en", "caption_cn"],
    classification: ["tag_source", "order"],
    groupKeyLabels,
  };
};

// ── getWebSchemaFields ────────────────────────────────────────────────────
export const getWebSchemaFields = () => [
  { name: "web_url", labelKey: "webUrl", label: "Web URL" },
  { name: "tag_en", labelKey: "tagEn", label: "Tag (EN)" },
  { name: "tag_cn", labelKey: "tagCn", label: "Tag (CN)" },
  { name: "type", labelKey: "type", label: "Type" },
  { name: "caption_en", labelKey: "captionEn", label: "Caption (EN)" },
  { name: "caption_cn", labelKey: "captionCn", label: "Caption (CN)" },
  { name: "tag_source", labelKey: "tagSource", label: "Tag Source" },
  { name: "order", labelKey: "order", label: "Order" },
];

// ── getWebFieldTypes ──────────────────────────────────────────────────────
export const getWebFieldTypes = () => ({
  arrayFields: [],
  multilineFields: ["caption_en", "caption_cn"],
});

