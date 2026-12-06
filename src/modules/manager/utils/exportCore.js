import {  } from "@/utils/mediaMarks";

/**
 * Generic helpers for collection CSV export.
 *
 * Every *ExportUtils file used to re-implement date formatting, null handling,
 * array joining and id normalisation. They now declare only their columns
 * (see the CONST block at the top of each file) and call these helpers.
 */

/** Read a possibly nested key: "order.artist_page_order". */
function readPath(item, key) {
  if (!key.includes(".")) return item?.[key];
  return key.split(".").reduce((acc, part) => (acc == null ? acc : acc[part]), item);
}

/** "2026-11-23T06:07:54.372Z" -> "2026-11-23 06:07:54" (empty on bad input). */
function formatDateTime(value) {
  if (!value) return "";
  try {
    const date = new Date(value);
    return date.toISOString().split("T")[0] + " " + date.toTimeString().split(" ")[0];
  } catch {
    return "";
  }
}

function formatCell(value, type) {
  if (type === "date") return formatDateTime(value);
  if (type === "arrayLines") return Array.isArray(value) ? value.join("\n\n") : "";
  if (type === "arrayComma") return Array.isArray(value) ? value.join(", ") : "";
  return value ?? "";
}

/**
 * Build export rows from a column spec.
 *
 * Column shape (see the CONST block in each collection's file):
 *   { key, en, cn, type? }   type: "date" | "arrayLines" | "arrayComma"
 *
 * @param {Array} items
 * @param {Array<{key: string, en: string, cn: string, type?: string}>} columns
 * @param {boolean} isCn  pick the cn labels when true
 */
export function buildExportRows(items, columns, isCn = false, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return [];
  return items.map((item) => {
    const row = {};
    for (const col of columns) {
      const raw = options.resolve ? options.resolve(item, col) : readPath(item, col.key);
      row[isCn ? col.cn : col.en] = formatCell(raw, col.type);
    }
    return row;
  });
}

/**
 * Normalise an incoming row (CSV or DB) to the editable manager shape.
 * "mark" keeps its position in fieldNames so the object shape stays identical
 * to the hand-written normalisers this replaced.
 */
