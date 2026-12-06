import { getMarkValue } from "@/utils/mediaMarks";
import { buildExportRows } from "./exportCore";

/**
 * Event — manager CSV export.
 *
 * CONST block: edit columns/labels here only.
 *   type "arrayLines" joins string[] with blank lines (long text)
 *   type "arrayComma" joins string[] with ", " (name lists)
 *   type "date"       formats DateTime as "YYYY-MM-DD HH:mm:ss"
 */
const EVENT_EXPORT_COLUMNS = [
  { key: "cover_img_url", en: "Cover Image URL", cn: "封面图片链接" },
  { key: "title", en: "Title", cn: "标题" },
  { key: "subtitle", en: "Subtitle", cn: "副标题" },
  { key: "year", en: "Year", cn: "年份" },
  { key: "date_time", en: "Date & Time", cn: "日期时间" },
  { key: "type", en: "Type", cn: "类型" },
  { key: "host", en: "Host", cn: "主办方" },
  { key: "support", en: "Support", cn: "支持单位" },
  { key: "special_thanks", en: "Special Thanks", cn: "特别鸣谢" },
  { key: "venue", en: "Venue", cn: "场地" },
  { key: "address", en: "Address", cn: "地址" },
  { key: "caption", en: "Caption", cn: "说明" },
  { key: "introduction", en: "Introduction", cn: "介绍", type: "arrayLines" },
  { key: "related_artist", en: "Related Artists", cn: "相关艺术家", type: "arrayComma" },
  { key: "web_url", en: "Web URL", cn: "网页链接" },
  { key: "video_url", en: "Video URL", cn: "视频链接" },
  { key: "mark", en: "Mark", cn: "标记" },
  { key: "order", en: "Order", cn: "排序" },
  { key: "language", en: "Language", cn: "语言" },
  { key: "updatedAt", en: "Updated At", cn: "更新时间", type: "date" },
];

function formatEventDataForCSV(events, isCn = false) {
  return buildExportRows(events, EVENT_EXPORT_COLUMNS, isCn);
}

/** Kept for existing callers (manager config uses this name). */
export function createComprehensiveEventExport(events, isCn = false) {
  return formatEventDataForCSV(events, isCn);
}

export const normalizeRow = (row) => {
  let mongoId = row._id?.$oid || row._id || row.id;
  if (mongoId && typeof mongoId === "object") {
    mongoId = mongoId.$oid || JSON.stringify(mongoId);
  }

  return {
    id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
    _id: mongoId,
    cover_img_url: row.cover_img_url || "",
    title: row.title || "",
    subtitle: row.subtitle || "",
    year: row.year || "",
    date_time: row.date_time || "",
    type: row.type || "",
    host: row.host || "",
    support: row.support || "",
    special_thanks: row.special_thanks || "",
    venue: row.venue || "",
    address: row.address || "",
    caption: row.caption || "",
    introduction: Array.isArray(row.introduction) ? row.introduction : (row.introduction ? [row.introduction] : []),
    related_artist: Array.isArray(row.related_artist) ? row.related_artist : (row.related_artist ? [row.related_artist] : []),
    web_url: row.web_url || "",
    video_url: row.video_url || "",
    mark: getMarkValue(row) || "",
    order: row.order || "",
    language: row.language || "",
    updatedAt: row.updatedAt || new Date().toISOString(),
    isNew: row.isNew || false,
  };
};
