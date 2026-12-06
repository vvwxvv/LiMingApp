// artworkExcelColumns.js — one column spec per schema (same shape as the
// per-schema label files). The Excel/CSV grid reads this to build its columns,
// so editing a column here is enough to change the grid — no page code.
//
// Shape: { key, type, label: { en, cn }, options? }
//   type: "text" | "textarea" | "select"
//   options (select only): array of strings.

export const ARTWORK_EXCEL_COLUMNS = [
  { key: "artist",        type: "text",     label: { en: "Artist",        cn: "艺术家" } },
  { key: "title",         type: "text",     label: { en: "Title",         cn: "标题" } },
  { key: "type",          type: "text",     label: { en: "Type",          cn: "类型" } },
  { key: "medium",        type: "text",     label: { en: "Medium",        cn: "媒介" } },
  { key: "year",          type: "text",     label: { en: "Year",          cn: "年份" } },
  { key: "size",          type: "text",     label: { en: "Size",          cn: "尺寸" } },
  { key: "series",        type: "text",     label: { en: "Series",        cn: "系列" } },
  { key: "caption",       type: "textarea", label: { en: "Caption",       cn: "说明" } },
  { key: "duration",      type: "text",     label: { en: "Duration",      cn: "时长" } },
  { key: "credits",       type: "text",     label: { en: "Credits",       cn: "鸣谢" } },
  { key: "special_thanks",type: "text",     label: { en: "Special Thanks",cn: "特别感谢" } },
  { key: "venue",         type: "text",     label: { en: "Venue",         cn: "场地" } },
  { key: "country",       type: "text",     label: { en: "Country",       cn: "国家" } },
  { key: "work_value",    type: "text",     label: { en: "Work Value",    cn: "作品价值" } },
  { key: "sold",          type: "select",   label: { en: "Sold",          cn: "已售" }, options: ["false", "true"] },
  { key: "language",      type: "text",     label: { en: "Language",      cn: "语言" } },
  { key: "video_url",     type: "text",     label: { en: "Video URL",     cn: "视频链接" } },
  { key: "web_url",       type: "text",     label: { en: "Web URL",       cn: "网页链接" } },
];
