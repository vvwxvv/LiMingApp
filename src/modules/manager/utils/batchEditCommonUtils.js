/**
 * Common utility functions for all Batch Edit pages
 * Shared across Dream, Writing, Reading, and Web schemas
 */

/**
 * Check if there are unsaved changes in the data
 * @param {Array} currentData - Current state of data
 * @param {Array} origData - Original data from server
 * @returns {boolean} - True if there are unsaved changes
 */
// ── Row comparison ─────────────────────────────────────────────────────────
// The server returns null for empty fields while the editor holds "" (and
// numbers can arrive as strings). Comparing with JSON.stringify marks those
// rows as "changed" forever, so every save rewrites untouched rows and bumps
// updatedAt. Normalise both sides instead.
const ID_KEYS = new Set(["id", "_id", "isNew"]);

const normValue = (v) => {
  if (v === null || v === undefined || v === "") return "";
  if (Array.isArray(v)) {
    const items = v.filter((x) => x !== null && x !== undefined && String(x).trim() !== "");
    return items.length ? JSON.stringify(items) : "";
  }
  if (typeof v === "object") {
    const entries = Object.entries(v).filter(([, x]) => x !== null && x !== undefined && String(x).trim() !== "");
    // {} and [] both mean "nothing here", same as null / "".
    return entries.length ? JSON.stringify(entries.sort(([a], [b]) => a.localeCompare(b))) : "";
  }
  return String(v);
};

/** Keys of `item` that really differ from `original` (empty↔null counts as same). */
export const changedKeysOf = (item, original) => {
  if (!original) return [];
  return Object.keys(item).filter((k) => !ID_KEYS.has(k) && normValue(item[k]) !== normValue(original[k]));
};

export const rowHasChanges = (item, original) => changedKeysOf(item, original).length > 0;

export const checkForChanges = (currentData, origData) => {
  const newItems = currentData.filter(
    (item) => item.isNew && (!item._id || item.id?.startsWith("temp"))
  );
  if (newItems.length > 0) return true;

  const existingItems = currentData.filter(
    (item) => item._id && !item.id?.startsWith("temp") && !item.isNew
  );
  const modifiedItems = existingItems.filter((item) =>
    rowHasChanges(item, origData.find((orig) => orig._id === item._id))
  );

  return modifiedItems.length > 0;
};

/**
 * Check if there are new rows being edited
 * @param {Array} data - Data array to check
 * @returns {boolean} - True if there are new rows
 */
export const hasNewRowsInData = (data) => {
  return data.some(
    (item) => item.isNew && (!item._id || item.id?.startsWith("temp"))
  );
};

/**
 * Calculate the number of new and modified items
 * @param {Array} data - Current data
 * @param {Array} originalData - Original data from server
 * @returns {Object} - Object with newCount and modifiedCount
 */
export const calculateChanges = (data, originalData) => {
  const newItems = data.filter(
    (item) => item.isNew && (!item._id || item.id?.startsWith("temp"))
  );
  const existingItems = data.filter(
    (item) => item._id && !item.id?.startsWith("temp") && !item.isNew
  );
  const modifiedItems = existingItems.filter((item) =>
    rowHasChanges(item, originalData.find((orig) => orig._id === item._id))
  );
  return {
    newCount: newItems.length,
    modifiedCount: modifiedItems.length,
  };
};

/**
 * Filter data by search term
 * @param {Array} data - Data to filter
 * @param {string} searchTerm - Search term
 * @returns {Array} - Filtered data
 */
/**
 * collectPendingChanges — split the editor state into rows to create and rows
 * to update. Only rows that actually differ from the server copy are returned,
 * so a 200-row table with a one-cell edit sends exactly one PUT.
 *
 * @param {Array} data          current rows (may contain isNew/temp id rows)
 * @param {Array} originalData  rows as loaded from the server
 * @returns {{created: Array, updated: Array}}
 */
export const collectPendingChanges = (data, originalData) => {
  const created = [];
  const updated = [];
  for (const item of data) {
    const isTemp = !item._id || String(item._id).startsWith("temp_") || item.isNew;
    if (isTemp) {
      created.push(item);
      continue;
    }
    const original = originalData.find((orig) => orig._id === item._id);
    if (rowHasChanges(item, original)) updated.push(item);
  }
  return { created, updated };
};

export const filterBySearchTerm = (data, searchTerm) => {
  if (!searchTerm) return data;

  return data.filter((item) => {
    if (!item) return true;
    try {
      const searchLower = searchTerm.toLowerCase();
      return Object.values(item).some((value) => {
        if (Array.isArray(value)) {
          return value.some((v) =>
            String(v).toLowerCase().includes(searchLower)
          );
        }
        return value && String(value).toLowerCase().includes(searchLower);
      });
    } catch {
      return true;
    }
  });
};

/**
 * Sort data by column
 * @param {Array} data - Data to sort
 * @param {string} orderBy - Column to order by
 * @param {string} order - Order direction ('asc' or 'desc')
 * @param {Array} columns - Column definitions
 * @returns {Array} - Sorted data
 */
/**
 * Pluralize helper function
 * @param {number} count - Count to check
 * @param {string} singular - Singular form
 * @param {string} plural - Plural form
 * @returns {string} - Correct form based on count
 */
/**
 * Export data to CSV format
 * @param {Array} data - Data to export
 * @param {Array} headers - CSV headers
 * @param {string} filename - Filename for download
 */
export const exportToCSV = (data, headers, filename) => {
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((key) => {
          let val = row[key] || "";
          if (Array.isArray(val)) {
            val = val.join("; ");
          }
          val = val.toString().replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(",")
    ),
  ].join("\n");

  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * toDisplayText — safe one-line preview of any field value.
 * Objects ({ en, cn } label pairs, { order } sub-objects) must never be
 * interpolated directly: that renders "[object Object]" in the UI.
 *
 * @param {*} v raw field value
 * @returns {string|null} printable text, or null when there is nothing to show
 */
export function toDisplayText(v) {
  if (typeof v === "string") return v.trim() || null;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.filter(Boolean).join(", ") || null;
  if (!v || typeof v !== "object") return null;
  if (v.cn || v.en || v.label) return v.cn || v.en || v.label;
  const parts = Object.entries(v)
    .filter(([, x]) => x !== null && x !== undefined && x !== "" && typeof x !== "object")
    .map(([k, x]) => `${k}: ${x}`);
  return parts.length ? parts.join(", ") : null;
}

/**
 * Headline of one manager list row. A config names it with `primaryField`;
 * configs that build it from several fields (resume) also ship a
 * `primaryResolver`. Shared by the editorial row and its accordion header.
 */
export const listRowTitle = (item, config, isCn, untitled) => {
  const read = (field) => {
    if (!item || !field) return "";
    const key = typeof field === "object" ? (isCn ? field.cn : field.en) : field;
    const value = item[key];
    if (value == null) return "";
    if (Array.isArray(value)) return value.filter(Boolean).join(", ");
    if (typeof value === "object") return isCn ? value.cn || value.en || "" : value.en || value.cn || "";
    return String(value);
  };
  const raw = config.primaryResolver ? config.primaryResolver(item, isCn) : read(config.primaryField);
  return String(raw || "").trim() || untitled;
};
