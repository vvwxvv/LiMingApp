import { getImageOrder, normalizeImageOrder } from "@/utils/mediaOrder";
import { getMarkValue } from "@/utils/mediaMarks";
import { buildExportRows } from "./exportCore";

/**
 * Image — manager CSV export.
 *
 * The CONST block below is the ONLY thing to edit when columns/labels change:
 *   key  = field on the record ("order.x" reads the nested order object)
 *   en   = English column header      cn = Chinese column header
 *   type = "date" for DateTime fields (formatted "YYYY-MM-DD HH:mm:ss")
 */
const IMAGE_EXPORT_COLUMNS = [
  { key: "img_url", en: "Image URL", cn: "图片链接" },
  { key: "tag_en", en: "Tag (EN)", cn: "标签(英)" },
  { key: "tag_cn", en: "Tag (CN)", cn: "标签(中)" },
  { key: "type", en: "Type", cn: "类型" },
  { key: "caption_en", en: "Caption (EN)", cn: "说明(英)" },
  { key: "caption_cn", en: "Caption (CN)", cn: "说明(中)" },
  { key: "mark", en: "Mark", cn: "标记" },
  { key: "tag_source", en: "Tag Source", cn: "标签来源" },
  { key: "order.artist_page_order", en: "Artist Page Order", cn: "艺术家页排序" },
  { key: "order.exhibition_page_order", en: "Exhibition Page Order", cn: "展览页排序" },
  { key: "order.art_fair_page_order", en: "Art Fair Page Order", cn: "艺博会页排序" },
  { key: "order.rolling_img_order", en: "Rolling Image Order (Artist Page)", cn: "轮播图排序（艺术家页）" },
  { key: "order.artist_detail_rolling_img_order", en: "Rolling Image Order (Artist Detail Page)", cn: "轮播图排序（艺术家详情页）" },
  { key: "updatedAt", en: "Updated At", cn: "更新时间", type: "date" },
];

function formatImageDataForCSV(images, isCn = false) {
  return buildExportRows(images, IMAGE_EXPORT_COLUMNS, isCn, {
    resolve: (image, col) =>
      col.key.startsWith("order.")
        ? getImageOrder(image, col.key.slice("order.".length))
        : image[col.key],
  });
}

/** Kept for existing callers (manager config uses this name). */
export function createComprehensiveImageExport(images, isCn = false) {
  return formatImageDataForCSV(images, isCn);
}

export const normalizeRow = (row) => {
  let mongoId = row._id?.$oid || row._id || row.id;
  if (mongoId && typeof mongoId === "object") {
    mongoId = mongoId.$oid || JSON.stringify(mongoId);
  }

  return {
    id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
    _id: mongoId,
    img_url: row.img_url || "",
    tag_en: row.tag_en || "",
    tag_cn: row.tag_cn || "",
    type: row.type || "",
    caption_en: row.caption_en || "",
    caption_cn: row.caption_cn || "",
    mark: getMarkValue(row) || "",
    tag_source: row.tag_source || "",
    order: normalizeImageOrder(
      row.order && typeof row.order === "object"
        ? row.order
        : {
            artist_page_order: row["order.artist_page_order"] ?? row.artist_page_order,
            exhibition_page_order: row["order.exhibition_page_order"] ?? row.exhibition_page_order,
            art_fair_page_order: row["order.art_fair_page_order"] ?? row.art_fair_page_order,
            rolling_img_order: row["order.rolling_img_order"] ?? row.rolling_img_order,
            artist_detail_rolling_img_order:
              row["order.artist_detail_rolling_img_order"] ??
              row.artist_detail_rolling_img_order,
          }
    ),
    updatedAt: row.updatedAt || new Date().toISOString(),
    isNew: row.isNew || false,
  };
};
