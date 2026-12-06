import { getMarkValue } from "@/utils/mediaMarks";
/**
 * ----------------------------------------------------------------------------
 * Writing Export Utilities – Compatible with Prisma Writing model
 * ----------------------------------------------------------------------------
 * Model fields used:
 *   id, cover_img_url, author, title, subtitle, summary, keywords, category,
 *   type, year, paragraphs[], caption, status, mark, tag, language,
 *   createdAt, updatedAt
 * ----------------------------------------------------------------------------
 */

/**
 * Creates a comprehensive export with all fields from the Writing model.
 * @param {Array} writingData - Array of writing objects (as per Prisma model)
 * @param {boolean} isCn - If true, uses Chinese column labels; otherwise English
 * @returns {Array} Formatted data for CSV/export
 */
export function createComprehensiveWritingExport(writingData, isCn) {
  if (!Array.isArray(writingData)) return [];

  return writingData.map((item) => ({
    ID: item.id || "",
    Author: item.author || "",
    Title: item.title || "",
    Subtitle: item.subtitle || "",
    Summary: item.summary || "",
    Keywords: item.keywords || "",
    Category: item.category || "",
    Type: item.type || "",
    Year: item.year || "",
    Paragraphs: (item.paragraphs || []).join("; "),
    Caption: item.caption || "",
    Status: item.status || "",
    Mark: getMarkValue(item) || "",
    Tag: item.tag || "",
    Language: item.language || "",
    "Cover Image URL": item.cover_img_url || "",
    Created: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString(isCn ? "zh-CN" : "en-US")
      : "",
    "Last Updated": item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString(isCn ? "zh-CN" : "en-US")
      : "",
  }));
}

/**
 * Formats Writing data for CSV export with all fields, using dynamic column headers.
 * @param {Array} writingData - Array of writing objects
 * @param {boolean} isCn - Whether to use Chinese labels
 * @returns {Array} Formatted data
 */
/**
 * Normalize an incoming row (from CSV or external source) to match the Prisma Writing model.
 * Handles both plain objects and MongoDB `_id` wrappers.
 * @param {Object} row
 * @returns {Object}
 */
