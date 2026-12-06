import { buildExportRows } from "./exportCore";

/**
 * Video — manager CSV export.
 *
 * The CONST block below is the ONLY thing to edit when columns/labels change:
 *   key  = field on the record
 *   en   = English column header      cn = Chinese column header
 *   type = "date" for DateTime fields (formatted "YYYY-MM-DD HH:mm:ss")
 */
const VIDEO_COLUMNS = [
  { key: "video_url", en: "Video URL", cn: "视频链接" },
  { key: "tag_en", en: "Tag (EN)", cn: "标签(英)" },
  { key: "tag_cn", en: "Tag (CN)", cn: "标签(中)" },
  { key: "type", en: "Type", cn: "类型" },
  { key: "caption_en", en: "Caption (EN)", cn: "说明(英)" },
  { key: "caption_cn", en: "Caption (CN)", cn: "说明(中)" },
  { key: "mark", en: "Mark", cn: "标记" },
  { key: "tag_source", en: "Tag Source", cn: "标签来源" },
  { key: "order", en: "Order", cn: "顺序" },
  { key: "updatedAt", en: "Updated At", cn: "更新时间", type: "date" },
];

function formatVideoDataForCSV(webs, isCn = false) {
  return buildExportRows(webs, VIDEO_COLUMNS, isCn);
}

export function createComprehensiveVideoExport(webs, isCn = false) {
  return formatVideoDataForCSV(webs, isCn);
}

