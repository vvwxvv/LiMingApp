import { getMarkValue } from "@/utils/mediaMarks";
/**
 * ----------------------------------------------------------------------------
 * Exhibition Export Utilities – Compatible with Prisma Exhibition model
 * ----------------------------------------------------------------------------
 * Model fields used:
 *   id, title, subtitle, type, date_start, date_end, opening_date, year,
 *   venue, location, curator, organiser, participating_artists, caption,
 *   description, introduction[], press_release[], related_artwork[],
 *   related_artist[], cover_img_url, web_url, video_url, language,
 *   order, mark, status, updatedAt
 *
 *   related_artwork is a JSON object array: [{ title, order, mark }]
 * ----------------------------------------------------------------------------
 */

// Flatten related_artwork ([{title, order, mark}]) into a readable string.
// Each entry: "Title (order:1, mark:x)"; order/mark are dropped when empty,
// so a bare-title entry just reads "Title". Non-object / legacy string
// entries fall back to their string form so old exports don't break.
function formatRelatedArtwork(list, sep = "; ") {
  if (!Array.isArray(list)) return "";
  return list
    .map((it) => {
      if (it && typeof it === "object") {
        const title = String(it.title || "").trim();
        if (!title) return "";
        const meta = [it.order ? `order:${String(it.order).trim()}` : ""].filter(Boolean);
        return meta.length ? `${title} (${meta.join(", ")})` : title;
      }
      return String(it || "").trim();
    })
    .filter(Boolean)
    .join(sep);
}

/**
 * Creates a comprehensive export with all fields from the Exhibition model.
 * @param {Array} exhibitionData - Array of exhibition objects (as per Prisma model)
 * @param {boolean} isCn - If true, uses Chinese column labels; otherwise English
 * @returns {Array} Formatted data for CSV/export
 */
export function createComprehensiveExhibitionExport(exhibitionData, isCn) {
  if (!Array.isArray(exhibitionData)) return [];

  return exhibitionData.map((item) => ({
    ID: item.id || "",
    Title: item.title || "",
    Subtitle: item.subtitle || "",
    Type: item.type || "",
    "Start Date": item.date_start || "",
    "End Date": item.date_end || "",
    "Opening Date": item.opening_date || "",
    Year: item.year || "",
    Venue: item.venue || "",
    Location: item.location || "",
    Curator: item.curator || "",
    Organiser: item.organiser || "",
    "Participating Artists": item.participating_artists || "",
    Caption: item.caption || "",
    Description: item.description || "",
    Introduction: (item.introduction || []).join("; "),
    "Press Release": (item.press_release || []).join("; "),
    "Related Artwork": formatRelatedArtwork(item.related_artwork),
    "Related Gallery Artist": (item.related_artist || []).join("; "),
    "Cover Image URL": item.cover_img_url || "",
    "Web URL": item.web_url || "",
    "Video URL": item.video_url || "",
    Language: item.language || "",
    Order: item.order || "",
    Mark: getMarkValue(item) || "",
    Status: item.status || "",
    "Last Updated": item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString(isCn ? "zh-CN" : "en-US")
      : "",
  }));
}

/**
 * Formats Exhibition data for CSV export with all fields, using dynamic column headers.
 * @param {Array} exhibitionData - Array of exhibition objects
 * @param {boolean} isCn - Whether to use Chinese labels
 * @returns {Array} Formatted data
 */
/**
 * Normalize an incoming row (from CSV or external source) to match the Prisma Exhibition model.
 * Handles both plain objects and MongoDB `_id` wrappers.
 * @param {Object} row
 * @returns {Object}
 */
