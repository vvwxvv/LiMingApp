/**
 * ----------------------------------------------------------------------------
 * Series Export Utilities – Fully compatible with Prisma Series model
 * ----------------------------------------------------------------------------
 * Model fields (Prisma):
 *   id, cover_img_url, artist, title, type, medium, year, caption,
 *   credits, special_thanks, introduction[], order, mark, tag[],
 *   language, updatedAt
 * ----------------------------------------------------------------------------
 */

// ============ 统一标签配置 ============
const FIELD_LABELS = {
  en: {
    id: "ID",
    cover_img_url: "Cover Image URL",
    artist: "Artist",
    title: "Title",
    type: "Type",
    medium: "Medium",
    year: "Year",
    caption: "Caption",
    credits: "Credits",
    special_thanks: "Special Thanks",
    introduction: "Introduction",
    order: "Order",
    mark: "Mark",                       //  NEW
    tag: "Tag",                          //  NEW
    language: "Language",
    updatedAt: "Updated At",
  },
  zh: {
    id: "ID",
    cover_img_url: "封面图片",
    artist: "艺术家",
    title: "标题",
    type: "类型",
    medium: "媒介",
    year: "年份",
    caption: "说明",
    credits: "鸣谢",
    special_thanks: "特别感谢",
    introduction: "引言",
    order: "排序",
    mark: "标记",                        //  NEW
    tag: "标签",                          //  NEW
    language: "语言",
    updatedAt: "更新时间",
  },
};

// ============ 工具函数 ============
function getLabels(isCn) {
  return isCn ? FIELD_LABELS.zh : FIELD_LABELS.en;
}

function formatArrayField(value) {
  return Array.isArray(value) ? value.join("; ") : "";
}

function formatDateTime(value) {
  if (!value) return "";
  try {
    const date = new Date(value);
    return date.toISOString().split("T")[0] + " " + date.toTimeString().split(" ")[0];
  } catch {
    return "";
  }
}

// Coerce string / array → array (used by tag).
function toArray(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    return v.split(/[;,]\s*/).map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

// ============ 1. 综合导出（所有字段） ============
export function createComprehensiveSeriesExport(seriesData, isCn = false) {
  if (!Array.isArray(seriesData)) return [];
  const labels = getLabels(isCn);

  return seriesData.map((item) => ({
    [labels.id]: item.id || "",
    [labels.cover_img_url]: item.cover_img_url || "",
    [labels.artist]: item.artist || "",
    [labels.title]: item.title || "",
    [labels.type]: item.type || "",
    [labels.medium]: item.medium || "",
    [labels.year]: item.year || "",
    [labels.caption]: item.caption || "",
    [labels.credits]: item.credits || "",
    [labels.special_thanks]: item.special_thanks || "",
    [labels.introduction]: formatArrayField(item.introduction),
    [labels.order]: item.order || "",
    [labels.mark]: item.mark || "",                          //  NEW
    [labels.tag]: formatArrayField(item.tag),                //  NEW
    [labels.language]: item.language || "",
    [labels.updatedAt]: formatDateTime(item.updatedAt),
  }));
}

// ============ 2. CSV 格式化（使用统一标签） ============
// ============ 3. 简化导出（仅核心字段） ============
// ============ 4. 语言专用导出（不适用，但保留占位，实际返回综合导出） ============
// ============ 5. 双语合并（与综合导出相同） ============
// ============ 6. 媒体 URL 验证 ============
// ============ 7. 详细导出（含验证状态） ============
// ============ 8. 统计数据 ============
// ============ 9. 统计导出为行数组 ============
// ============ 10. 文件名生成 ============
// ============ 11. 格式化辅助（保留原有接口风格） ============
// ============ 12. 数据规范化 ============
export const normalizeSeriesRow = (row) => {
  let mongoId = row._id?.$oid || row._id || row.id;
  if (mongoId && typeof mongoId === "object") {
    mongoId = mongoId.$oid || JSON.stringify(mongoId);
  }

  return {
    id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
    _id: mongoId,
    cover_img_url: row.cover_img_url || "",
    artist: row.artist || "",
    title: row.title || "",
    type: row.type || "",
    medium: row.medium || "",
    year: row.year || "",
    caption: row.caption || "",
    credits: row.credits || "",
    special_thanks: row.special_thanks || "",
    introduction: toArray(row.introduction),         //  use toArray for safety
    order: row.order || "",
    mark: row.mark || "",                            //  NEW
    tag: toArray(row.tag),                           //  NEW
    language: row.language || "",
    updatedAt: row.updatedAt || "",
    isNew: row.isNew || false,
  };
};