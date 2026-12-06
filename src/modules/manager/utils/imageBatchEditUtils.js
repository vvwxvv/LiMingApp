
/**
 * Get field group definitions for Image data
 */

export const getImageFieldGroups = (isCn) => {
  const groupKeyLabels = {
    core: isCn ? "核心信息" : "Core Info",
    content: isCn ? "内容" : "Content",
    classification: isCn ? "分类" : "Classification",
  };

  return {
    core: ["img_url", "tag_en", "tag_cn", "type"],
    content: ["caption_en", "caption_cn"],
    classification: ["tag_source", "order.artist_page_order", "order.exhibition_page_order", "order.art_fair_page_order", "order.rolling_img_order", "order.artist_detail_rolling_img_order"],
    groupKeyLabels,
  };
};

/**
 * Get all Image schema fields for column definitions
 */
export const getImageSchemaFields = () => [
  { name: "img_url", labelKey: "imgUrl", label: "Image URL" },
  { name: "tag_en", labelKey: "tagEn", label: "Tag (EN)" },
  { name: "tag_cn", labelKey: "tagCn", label: "Tag (CN)" },
  { name: "type", labelKey: "type", label: "Type" },
  { name: "caption_en", labelKey: "captionEn", label: "Caption (EN)" },
  { name: "caption_cn", labelKey: "captionCn", label: "Caption (CN)" },
  { name: "tag_source", labelKey: "tagSource", label: "Tag Source" },
  { name: "order.artist_page_order",     labelKey: "order.artist_page_order",     label: "Artist Page Order" },
  { name: "order.exhibition_page_order", labelKey: "order.exhibition_page_order", label: "Exhibition Page Order" },
  { name: "order.art_fair_page_order",   labelKey: "order.art_fair_page_order",   label: "Art Fair Page Order" },
  { name: "order.rolling_img_order",     labelKey: "order.rolling_img_order",     label: "Rolling Image Order" },
  { name: "order.artist_detail_rolling_img_order", labelKey: "order.artist_detail_rolling_img_order", label: "Artist Detail Rolling Image Order" },
];

/**
 * Get field type categories for Image data
 */
export const getImageFieldTypes = () => ({
  arrayFields: [],
  multilineFields: ["caption_en", "caption_cn"],
});

/**
 * Export Image data to CSV format
 */
/**
 * Filter data by search term
 */
/**
 * Sort data by column
 */
/**
 * Pluralize helper function
 */
