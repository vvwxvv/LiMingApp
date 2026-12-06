// utils/dateFormatter.js

/**
 * USAGE EXAMPLES:
 * 
 * 
 * 
 * // Format updatedAt field from database
 * const formattedDate = formatUpdatedAt("2025-08-16T04:30:50.382Z");
 * // Result: "2025-08-16_04-30-50"
 * 
 * // Format current date
 * const currentFormatted = getCurrentUpdatedAtFormat();
 * // Result: "2025-01-27_15-45-30" (current date/time)
 */

// Add this function for Chinese date format if needed
/**
 * Formats a date in month-day-year-hour-min-second format
 * @param {Date} date - The date to format (defaults to current date)
 * @returns {string} Formatted date string
 */
function formatDateForAPI(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  
  return `${month}-${day}-${year}-${hour}-${minute}-${second}`;
}

/**
 * Gets current date in the required format for API
 * @returns {string} Current date in month-day-year-hour-min-second format
 */
export function getCurrentFormattedDate() {
  return formatDateForAPI(new Date());
}

/**
 * Converts ISO string to formatted date
 * @param {string} isoString - ISO date string
 * @returns {string} Formatted date string
 */

