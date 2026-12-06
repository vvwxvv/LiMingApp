import { getMarkValue } from "@/utils/mediaMarks";
/**
 * ----------------------------------------------------------------------------
 * About Export Utilities – Compatible with Prisma About model
 * ----------------------------------------------------------------------------
 * Model fields used:
 *   id, artist, portrait_image_url, caption, introduction[], pdf_url, web_url,
 *   language, order, mark, updatedAt
 * ----------------------------------------------------------------------------
 */

/**
 * Creates a comprehensive export with all fields from the About model.
 * @param {Array} aboutData - Array of About objects (as per Prisma model)
 * @param {boolean} isCn - If true, uses Chinese column labels; otherwise English
 * @returns {Array} Formatted data for CSV/export
 */
export function createComprehensiveAboutExport(aboutData, isCn) {
  if (!Array.isArray(aboutData)) return [];

  return aboutData.map((item) => ({
    ID: item.id || "",
    Artist: item.artist || "",
    "Portrait Image URL": item.portrait_image_url || "",
    Caption: item.caption || "",
    Introduction: (item.introduction || []).join("; "),
    "PDF URL": item.pdf_url || "",                 // 新增
    "Website URL": item.web_url || "",             // 新增
    Language: item.language || "",
    Order: item.order || "",
    Mark: getMarkValue(item) || "",
    "Last Updated": item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString(isCn ? "zh-CN" : "en-US")
      : "",
  }));
}

/**
 * Formats About data for CSV export with all fields.
 * @param {Array} aboutData - Array of About objects
 * @param {boolean} isCn - Whether to use Chinese labels
 * @returns {Array} Formatted data
 */
/**
 * Simplified export – only essential fields.
 * (Still includes pdf_url and web_url for completeness.)
 * @param {Array} aboutData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Language‑specific export – uses the `language` field.
 * (Caller should filter by language beforehand; this only formats.)
 * @param {Array} aboutData - Already filtered by language if needed
 * @param {boolean} isCn - Only affects column labels
 * @returns {Array}
 */
/**
 * Validates portrait image URL.
 * @param {Array} aboutData
 * @returns {Array} Original data plus validation flag
 */
/**
 * Detailed export with URL validation and new fields.
 * @param {Array} aboutData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Returns statistics based on the About model fields (including new URL fields).
 * @param {Array} aboutData
 * @param {boolean} isCn
 * @returns {Object}
 */
/**
 * Creates a statistics export as an array of rows.
 * @param {Array} aboutData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Returns a timestamped filename for the export.
 * @param {boolean} isCn
 * @param {string} exportType
 * @returns {string}
 */
/**
 * Format introduction array into a readable string.
 * @param {Array} introduction
 * @param {boolean} isCn (unused, kept for consistency)
 * @returns {string}
 */
/**
 * Validate a single portrait URL.
 * @param {string} url
 * @returns {boolean}
 */
/**
 * Normalize an incoming row (from CSV or external source) to match the Prisma About model.
 * Handles both plain objects and MongoDB `_id` wrappers.
 * @param {Object} row
 * @returns {Object}
 */
export const normalizeAboutRow = (row) => {
  let mongoId = row._id?.$oid || row._id || row.id;
  if (mongoId && typeof mongoId === "object") {
    mongoId = mongoId.$oid || JSON.stringify(mongoId);
  }

  return {
    id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
    _id: mongoId,
    artist: row.artist || "",
    portrait_image_url: row.portrait_image_url || "",
    caption: row.caption || "",
    introduction: Array.isArray(row.introduction) ? row.introduction : [],
    pdf_url: row.pdf_url || "",                           // 新增
    web_url: row.web_url || "",                           // 新增
    language: row.language || "",
    order: row.order || "",
    mark: getMarkValue(row) || "",
    updatedAt: row.updatedAt || "",
    isNew: row.isNew || false,
  };
};