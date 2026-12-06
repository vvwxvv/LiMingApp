/**
 * ----------------------------------------------------------------------------
 * ArtistContact Export Utilities – Compatible with Prisma ArtistContact model
 * ----------------------------------------------------------------------------
 * Model fields used:
 *   id,artist_name, opening_time, email, phone, address[], social_media[],
 *   web_url, language, order, updatedAt
 * ----------------------------------------------------------------------------
 */

/**
 * Creates a comprehensive export with all fields from the ArtistContact model.
 * @param {Array} contactData - Array of ArtistContact objects (as per Prisma model)
 * @param {boolean} isCn - If true, uses Chinese column labels; otherwise English
 * @returns {Array} Formatted data for CSV/export
 */
export function createComprehensiveArtistContactExport(contactData, isCn) {
  if (!Array.isArray(contactData)) return [];

  return contactData.map((item) => ({
    ID: item.id || "",
    "Artist Name": item.artist_name || "",
    Email: item.email || "",
    Phone: item.phone || "",
    Address: (item.address || []).join("; "),
    "Social Media": (item.social_media || [])
      .map(s => `${s.platform}: ${s.account} (${s.url})`)
      .join(" | "),
    "Website URL": item.web_url || "",
    Language: item.language || "",
    Order: item.order || "",
    "Last Updated": item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString(isCn ? "zh-CN" : "en-US")
      : "",
  }));
}

/**
 * Formats ArtistContact data for CSV export with all fields.
 * @param {Array} contactData - Array of ArtistContact objects
 * @param {boolean} isCn - Whether to use Chinese labels
 * @returns {Array} Formatted data
 */
/**
 * Simplified export – only essential fields.
 * @param {Array} contactData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Language‑specific export – uses the `language` field.
 * (Caller should filter by language beforehand; this only formats.)
 * @param {Array} contactData - Already filtered by language if needed
 * @param {boolean} isCn - Only affects column labels
 * @returns {Array}
 */
/**
 * Validates website URL.
 * @param {Array} contactData
 * @returns {Array} Original data plus validation flag
 */
/**
 * Detailed export with URL validation.
 * @param {Array} contactData
 * @param {boolean} isCn
 * @returns {Array}
 */
/**
 * Returns statistics based on the ArtistContact model fields.
 * @param {Array} contactData
 * @param {boolean} isCn
 * @returns {Object}
 */
/**
 * Creates a statistics export as an array of rows.
 * @param {Array} contactData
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
 * Format address array into a readable string.
 * @param {Array} address
 * @param {boolean} isCn (unused, kept for consistency)
 * @returns {string}
 */
/**
 * Format social_media array into a readable string.
 * @param {Array} socialMedia
 * @param {boolean} isCn (unused)
 * @returns {string}
 */
/**
 * Validate a single website URL.
 * @param {string} url
 * @returns {boolean}
 */
/**
 * Normalize an incoming row (from CSV or external source) to match the Prisma ArtistContact model.
 * Handles both plain objects and MongoDB `_id` wrappers.
 * @param {Object} row
 * @returns {Object}
 */
