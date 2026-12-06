/**
 * normalizeRecord — map any collection row to ONE canonical shape so a single
 * CollectionArchive can render every collection identically.
 *
 * Canonical: { id, no, title, artist, type, series, year, status, cover,
 *              dims, duration, notes, ord }
 */
function get(obj, path) {
  if (obj == null || typeof path !== "string") return undefined;
  return path.split(".").reduce((a, k) => (a == null ? undefined : a[k]), obj);
}
function toNumber(v) {
  if (v == null || (typeof v === "string" && v.trim() === "")) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function firstText(v) {
  if (Array.isArray(v)) return v.length ? String(v[0]) : "";
  return v == null ? "" : String(v);
}

export function normalizeRecord(row, i, cfg = {}) {
  const f = cfg.fields || {};
  const id = (f.id && get(row, f.id)) || row._id || row.id || i;
  const yearRaw = f.year ? get(row, f.year) : row.year;
  const ym = String(yearRaw || "").match(/\d{4}/);
  const cover = f.cover ? String(get(row, f.cover) || "") : String(row.cover_img_url || row.image_url || "");
  const statusRaw = f.status ? get(row, f.status) : row.sold;
  const status = (typeof statusRaw === "string" && statusRaw.trim())
    ? statusRaw
    : (statusRaw ? "Sold" : "Available");
  return {
    __raw: row,
    id,
    no: String(i + 1).padStart(3, "0"),
    title: (f.title ? String(get(row, f.title) || "") : String(row.title || "")) || "",
    artist: (f.artist ? String(get(row, f.artist) || "") : String(row.artist || "")) || "",
    type: (f.type ? String(get(row, f.type) || "") : String(row.type || row.medium || "")) || "",
    series: (f.series ? String(get(row, f.series) || "") : String(row.series || "")) || "",
    year: ym ? Number(ym[0]) : 0,
    status,
    cover,
    dims: (f.dims ? String(get(row, f.dims) || "") : String(row.size || "")) || "",
    duration: (f.duration ? String(get(row, f.duration) || "") : String(row.duration || "")) || "",
    notes: firstText(f.notes ? get(row, f.notes) : row.introduction).slice(0, 80),
    ord: toNumber(f.orderPath ? get(row, f.orderPath) : (row.order && typeof row.order === "object" ? row.order.artist_page_order : row.order)),
  };
}

export function normalizeList(rows = [], cfg = {}) {
  return (rows || []).map((r, i) => normalizeRecord(r, i, cfg));
}
