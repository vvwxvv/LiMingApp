/**
 * ----------------------------------------------------------------------------
 * Artwork Export Utilities – Fully compatible with Prisma Artwork model
 * ----------------------------------------------------------------------------
 * Model fields (Prisma):
 *   id, cover_img_url, related_exhibition, artist, title, type,
 *   medium, year, size, series, caption, duration, credits, special_thanks,
 *   introduction[], venue, country, video_url, web_url, work_value, sold,
 *   relatedWebs[], order, mark, tag[], language, updatedAt
 * ----------------------------------------------------------------------------
 */

import { getArtworkOrder } from "@/utils/artworkOrder";
import { getMarkValue } from "@/utils/mediaMarks";

// ============ 统一标签配置 ============
const FIELD_LABELS = {
  en: {
    id: "ID",
    artist: "Artist",
    title: "Title",
    type: "Type",
    medium: "Medium",
    year: "Year",
    size: "Size",
    series: "Series",
    caption: "Caption",
    duration: "Duration",
    credits: "Credits",
    special_thanks: "Special Thanks",
    introduction: "Introduction",
    related_exhibition: "Related Gallery/Exhibition",
    relatedWebs: "Related Websites",           //  NEW
    venue: "Venue",                            //  NEW
    country: "Country",                        //  NEW
    work_value: "Work Value",
    sold: "Sold",
    tag: "Tag",                                //  NEW
    "order.artist_page_order": "Artist Page Order",
    "order.exhibition_page_order": "Exhibition Page Order",
    "order.art_fair_page_order": "Art Fair Page Order",
    cover_img_url: "Cover Image URL",
    video_url: "Video URL",
    web_url: "Web URL",
    mark: "Mark",
    language: "Language",
    updatedAt: "Updated At",
  },
  zh: {
    id: "ID",
    artist: "艺术家",
    title: "标题",
    type: "类型",
    medium: "媒介",
    year: "年份",
    size: "尺寸",
    series: "系列",
    caption: "说明",
    duration: "时长",
    credits: "鸣谢",
    special_thanks: "特别感谢",
    introduction: "介绍",
    related_exhibition: "关联画廊/展览",
    relatedWebs: "相关网页",                    //  NEW
    venue: "场地",                              //  NEW
    country: "国家",                            //  NEW
    work_value: "作品价值",
    sold: "已售",
    tag: "标签",                                //  NEW
    "order.artist_page_order": "艺术家页排序",
    "order.exhibition_page_order": "展览页排序",
    "order.art_fair_page_order": "艺博会页排序",
    cover_img_url: "封面图片",
    video_url: "视频链接",
    web_url: "网页链接",
    mark: "标记",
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

function formatIntroduction(value) {
  return Array.isArray(value) ? value.join(" | ") : "";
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

// ============ 1. 综合导出（所有字段） ============
export function createComprehensiveArtworkExport(artworkData, isCn = false) {
  if (!Array.isArray(artworkData)) return [];
  const labels = getLabels(isCn);

  return artworkData.map((item) => ({
    [labels.id]: item.id || "",
    [labels.artist]: item.artist || "",
    [labels.title]: item.title || "",
    [labels.type]: item.type || "",
    [labels.medium]: item.medium || "",
    [labels.year]: item.year || "",
    [labels.size]: item.size || "",
    [labels.series]: item.series || "",
    [labels.caption]: item.caption || "",
    [labels.duration]: item.duration || "",
    [labels.credits]: item.credits || "",
    [labels.special_thanks]: item.special_thanks || "",
    [labels.introduction]: formatIntroduction(item.introduction),
    [labels.related_exhibition]: formatArrayField(item.related_exhibition),
    [labels.relatedWebs]: formatArrayField(item.relatedWebs),   //  NEW
    [labels.venue]: item.venue || "",                           //  NEW
    [labels.country]: item.country || "",                       //  NEW
    [labels.work_value]: item.work_value || "",
    [labels.sold]: item.sold || "",
    [labels.tag]: formatArrayField(item.tag),                   //  NEW
    [labels["order.artist_page_order"]]: getArtworkOrder(item, "artist_page_order"),
    [labels["order.exhibition_page_order"]]: getArtworkOrder(item, "exhibition_page_order"),
    [labels["order.art_fair_page_order"]]: getArtworkOrder(item, "art_fair_page_order"),
    [labels.cover_img_url]: item.cover_img_url || "",
    [labels.video_url]: item.video_url || "",
    [labels.web_url]: item.web_url || "",
    [labels.mark]: getMarkValue(item) || "",
    [labels.language]: item.language || "",
    [labels.updatedAt]: formatDateTime(item.updatedAt),
  }));
}

// ============ 2. CSV 格式化（使用统一标签） ============
// ============ 3. 简化导出（仅核心字段） ============
// ============ 4. 语言专用导出（主要艺术信息） ============
// ============ 5. 双语合并（保留原始字段，实际与综合导出相同） ============
// ============ 6. 媒体 URL 验证 ============
// ============ 7. 详细导出（含验证状态） ============
// ============ 8. 统计数据 ============
// ============ 9. 统计导出为行数组 ============
// ============ 10. 文件名生成 ============
// ============ 11. 格式化辅助（保留原有接口） ============
// ============ 12. 数据规范化（含新字段） ============
