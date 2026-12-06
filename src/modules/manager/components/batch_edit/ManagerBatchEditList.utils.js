// Pure data helpers extracted from ManagerBatchEditList.jsx so that file stays
// inside its size gate. No React, no hooks, no component state — testable in
// isolation. Imported back by ManagerBatchEditList.jsx.

const IMG_FIELDS = new Set(["cover_img_url", "image_url", "img_url", "avatar_url"]);
const META_FIELDS = new Set(["medium", "type", "series", "year", "status"]);

function hasUsableGroups(groups) {
  return groups.some((g) => !g.noGroup && g.rows.length > 0);
}

function toComparableLabel(row, getLabel) {
  if (getLabel) {
    const raw = getLabel(row);
    if (typeof raw === "string") return raw;
    if (typeof raw === "number") return String(raw);
  }
  const fallback =
    row?.title_en ?? row?.title_cn ??
    row?.name_en  ?? row?.name_cn  ??
    row?.title    ?? row?.name     ??
    row?.label    ?? row?.id       ?? "";
  return typeof fallback === "string" ? fallback : String(fallback);
}

function defaultRowMatches(row, query, getLabel) {
  const label = toComparableLabel(row, getLabel);
  if (label.toLowerCase().includes(query)) return true;

  return Object.values(row).some((value) => {
    if (typeof value === "string") return value.toLowerCase().includes(query);
    if (Array.isArray(value)) {
      return value.some((v) => typeof v === "string" && v.toLowerCase().includes(query));
    }
    return false;
  });
}

function defaultSortRows(rows, dir, config, getLabel) {
  const sorted = [...rows].sort((a, b) => {
    if (config.sortType === "numeric") {
      const av = a.order ?? a.index ?? 0;
      const bv = b.order ?? b.index ?? 0;
      return av - bv;
    }
    return toComparableLabel(a, getLabel).localeCompare(toComparableLabel(b, getLabel));
  });
  return dir === config.sortDefaultDir ? sorted : sorted.reverse();
}

function biStr(en, cn) {
  return [en, cn].filter(Boolean).join(" / ");
}

function deriveTitle(row, bodyColumns) {
  const explicit = biStr(row.title_en, row.title_cn) || biStr(row.name_en, row.name_cn) ||
    biStr(row.caption_en, row.caption_cn) || row.title || row.name || row.caption;
  if (explicit) return explicit;
  // Never fall back to artist, or a new row shows the artist as its title.
  const first = bodyColumns.find((c) => c?.field && !["artist", "artist_en", "artist_cn", "language"].includes(c.field));
  return (first && row[first.field]) || "";
}

function deriveSubtitle(row) {
  return [
    biStr(row.artist_en, row.artist_cn) || row.artist || "",
    biStr(row.type_en,   row.type_cn)   || row.type   || "",
    row.year || "",
  ].filter(Boolean).join(" · ");
}

function parseOrderVal(v) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : Infinity;
}

function detectSortFields(data) {
  if (!data?.length) return { hasYear: false, hasOrder: false, hasUpdatedAt: false };
  const s = data[0];
  return {
    hasYear:      "year"      in s,
    hasOrder:     "order"     in s,
    hasUpdatedAt: "updatedAt" in s,
  };
}

function resolveDefault(fields, overrideKey, overrideDir) {
  if (overrideKey) {
    const f = fields.find((f) => f.key === overrideKey);
    return { key: overrideKey, dir: overrideDir ?? f?.defaultDir ?? "asc" };
  }
  for (const p of ["order", "year"]) {
    const f = fields.find((f) => f.key === p);
    if (f) return { key: f.key, dir: f.defaultDir ?? "asc" };
  }
  const first = fields[0];
  return { key: first?.key ?? "alpha", dir: first?.defaultDir ?? "asc" };
}

function sortData(data, sortKey, sortDir, options = {}) {
  const { getAlphaKey, fields = [] } = options;

  const defaultAlpha = (row) => (
    row.title_en || row.title_cn ||
    row.name_en  || row.name_cn  ||
    row.title    || row.name     || ""
  ).toLowerCase();

  const alphaFn  = getAlphaKey ?? defaultAlpha;
  const fieldDef = fields.find((f) => f.key === sortKey);
  const type     = sortKey === "alpha"
    ? "string"
    : fieldDef?.type ?? (sortKey === "year" ? "numeric" : "string");

  return [...data].sort((a, b) => {
    if (type === "numeric") {
      const va = parseFloat(a[sortKey]) || 0;
      const vb = parseFloat(b[sortKey]) || 0;
      return sortDir === "asc" ? va - vb : vb - va;
    }
    if (type === "date") {
      const va = new Date(a[sortKey] || 0).getTime();
      const vb = new Date(b[sortKey] || 0).getTime();
      return sortDir === "asc" ? va - vb : vb - va;
    }
    const sa = sortKey === "alpha" ? alphaFn(a) : String(a[sortKey] ?? "").toLowerCase();
    const sb = sortKey === "alpha" ? alphaFn(b) : String(b[sortKey] ?? "").toLowerCase();
    return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
  });
}

const isOrderMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);

const orderMapEntries = (v) =>
  Object.entries(v || {}).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
  );

const shortOrderKey = (key = "") =>
  String(key)
    .replace(/_?(page_)?order$/i, "")
    .replace(/^art_fair$/i, "fair")
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export {
  IMG_FIELDS, META_FIELDS,
  hasUsableGroups, toComparableLabel, defaultRowMatches, defaultSortRows,
  biStr, deriveTitle, deriveSubtitle, parseOrderVal,
  detectSortFields, resolveDefault, sortData,
  isOrderMap, orderMapEntries, shortOrderKey,
};
