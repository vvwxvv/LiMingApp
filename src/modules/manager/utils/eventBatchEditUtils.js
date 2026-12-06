/**
 * Check if there are unsaved changes in the data
 */
/**
 * Check if there are new rows being edited
 */
/**
 * Calculate the number of new and modified items
 */
/**
 * Get field group definitions for Event data (aligned with Moodsea Prisma model)
 */
export const getEventFieldGroups = (isCn) => {
  const groupKeyLabels = {
    basic: isCn ? "基础信息" : "Basic Info",
    location: isCn ? "位置信息" : "Location",
    content: isCn ? "内容" : "Content",
    relations: isCn ? "关联关系" : "Relations",
    links: isCn ? "链接" : "Links",
    meta: isCn ? "元数据" : "Metadata",
  };

  return {
    basic: [
      "cover_img_url",
      "title",
      "subtitle",
      "year",
      "date_time",
      "type",
      "host",
      "support",
      "special_thanks",
    ],
    location: ["venue", "address"],
    content: ["caption", "introduction"],
    relations: ["related_artist"],
    links: ["web_url", "video_url"],
    meta: ["order", "language"],
    groupKeyLabels,
  };
};

/**
 * Get all Event schema fields for column definitions (full Moodsea Prisma model)
 */
export const getEventSchemaFields = () => [
  { name: "cover_img_url", labelKey: "coverImageUrl", label: "Cover Image URL" },
  { name: "title", labelKey: "title", label: "Title" },
  { name: "subtitle", labelKey: "subtitle", label: "Subtitle" },
  { name: "year", labelKey: "year", label: "Year" },
  { name: "date_time", labelKey: "date_time", label: "Date & Time" },
  { name: "type", labelKey: "type", label: "Type" },
  { name: "host", labelKey: "host", label: "Host" },
  { name: "support", labelKey: "support", label: "Support" },
  { name: "special_thanks", labelKey: "special_thanks", label: "Special Thanks" },
  { name: "venue", labelKey: "venue", label: "Venue" },
  { name: "address", labelKey: "address", label: "Address" },
  { name: "caption", labelKey: "caption", label: "Caption" },
  { name: "introduction", labelKey: "introduction", label: "Introduction" },
  { name: "related_artist", labelKey: "related_artist", label: "Related Artists" },
  { name: "web_url", labelKey: "web_url", label: "Web URL" },
  { name: "video_url", labelKey: "video_url", label: "Video URL" },
  { name: "order", labelKey: "order", label: "Order" },
  { name: "language", labelKey: "language", label: "Language" },
  { name: "updatedAt", labelKey: "updatedAt", label: "Last Updated" },
];

/**
 * Get field type categories for Event data
 */
export const getEventFieldTypes = () => ({
  arrayFields: ["introduction", "related_artist"],
  multilineFields: ["caption"],
});

/**
 * Export Event data to CSV format (aligned with Moodsea Prisma fields)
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
