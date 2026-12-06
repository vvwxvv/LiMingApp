/**
 * ----------------------------------------------------------------------------
 * Enquire Export Utilities – Compatible with Prisma Enquire model
 * ----------------------------------------------------------------------------
 * Model fields used:
 *   id, name, email, message, createdAt, status
 * ----------------------------------------------------------------------------
 */

/**
 * Creates a comprehensive export with all fields from the Enquire model.
 * @param {Array} enquireData - Array of enquire objects (as per Prisma model)
 * @param {boolean} isCn - If true, uses Chinese column labels; otherwise English
 * @returns {Array} Formatted data for CSV/export
 */
export function createComprehensiveEnquireExport(enquireData, isCn) {
  if (!Array.isArray(enquireData)) return [];

  return enquireData.map((item) => ({
    ID: item.id || "",
    Name: item.name || "",
    Email: item.email || "",
    Message: item.message || "",
    Status: item.status || "",
    "Date Created": item.createdAt
      ? new Date(item.createdAt).toLocaleString(isCn ? "zh-CN" : "en-US")
      : "",
  }));
}

/**
 * Formats Enquire data for CSV export with all fields, using dynamic column headers.
 * @param {Array} enquireData - Array of enquire objects
 * @param {boolean} isCn - Whether to use Chinese labels
 * @returns {Array} Formatted data
 */
/**
 * Simplified export – only essential fields.
 * @param {Array} enquireData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Language‑specific export – format data based on locale labels.
 * @param {Array} enquireData
 * @param {boolean} isCn - Only affects column labels
 * @returns {Array}
 */
/**
 * Bilingual combined export – keeps standard functionality.
 * @param {Array} enquireData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Validates email formats.
 * @param {Array} enquireData
 * @returns {Array} Original data plus validation flags
 */
/**
 * Detailed export with Email validation status.
 * @param {Array} enquireData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Returns statistics based on the Enquire model fields.
 * @param {Array} enquireData
 * @param {boolean} isCn
 * @returns {Object}
 */
/**
 * Creates a statistics export as an array of rows.
 * @param {Array} enquireData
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
 * Format Enquiry Name (helper function).
 */
/**
 * Validate an email string.
 */
/**
 * Normalize an incoming row (from CSV or external source) to match the Prisma model.
 * This version handles both plain objects and those with MongoDB `_id` wrappers.
 */
