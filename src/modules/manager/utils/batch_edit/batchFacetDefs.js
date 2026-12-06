/**
 * ===========================================================================
 * WHAT   The facet table: every dimension a batch page can filter on, how one
 *        row answers it, and which dimensions each collection offers.
 * USED   batchFilterOptions.js (specs + apply), tagFacetConfig.js (labels)
 * LOGIC  A facet is { key, label, allLabel, getValues(row, ctx) }. getValues
 *        returns an ARRAY because one row can answer several values (an image
 *        of a group show belongs to every artist in the show). ctx carries the
 *        two dictionaries: { index, artistIndex, termIndex }.
 * EDIT   Add a facet here, then list its key in ENTITY_FACETS.
 * ===========================================================================
 */

export const SOURCE_SEP = "\u001f";

const text = (v) => String(v ?? "").trim();
const key = (v) => text(v).toLowerCase();

const asList = (value) => (Array.isArray(value) ? value : [value]);

const unique = (list) => [...new Set((list || []).filter(Boolean))];

export { text, key };
/** Encode a resolved source as one comparable string: kind + title. */


/** Bilingual labels for the kinds buildImageSourceIndex can return. */
const SOURCE_LABEL = {
  artwork: { en: "Work", cn: "作品" },
  exhibition: { en: "Exhibition", cn: "展览" },
  fair: { en: "Art Fair", cn: "艺博会" },
  event: { en: "Event", cn: "活动" },
  bibliography: { en: "Bibliography", cn: "文献" },
  series: { en: "Series", cn: "系列" },
  about: { en: "Biography", cn: "艺术家简介" },
};

export const sourceKindLabel = (kind, isCn) =>
  (SOURCE_LABEL[kind] || SOURCE_LABEL.artwork)[isCn ? "cn" : "en"];

/** Tag -> { kind, title, artists } when a tag index is available. */
const resolveSource = (row, index) => {
  if (!index || typeof index.resolveImageSource !== "function") return null;
  try {
    return index.resolveImageSource(row) || null;
  } catch {
    return null;
  }
};



/** First 4-digit year in a date-ish string ("2021-05-04" -> "2021"). */
const yearOf = (value) => {
  const m = String(value ?? "").match(/(\d{4})/);
  return m ? m[1] : "";
};

// ---------------------------------------------------------------------------
// FACETS
// ---------------------------------------------------------------------------
export const FACETS = {
  artist: {
    label: { en: "Artist", cn: "艺术家" },
    allLabel: { en: "Artist: All", cn: "艺术家：全部" },
    // One artist, two spellings: "Li Ming" and "李明" are the same person, so
    // every name is folded onto its canonical key before it becomes a value.
    // Without this the facet lists the artist twice and each value only finds
    // half of the records (see hooks/useArtistPairIndex).
    getValues: (row, ctx) => {
      const source = resolveSource(row, ctx.index);
      const names = source?.artists?.length
        ? source.artists.map(text)
        : [...asList(row?.related_artist), row?.artist].map(text).filter(Boolean);
      return unique(names.map((name) => ctx.artistIndex?.keyOf?.(name) || name));
    },
    // One language only: an English page shows "Li Ming", a Chinese page 李明.
    optionLabel: (value, isCn, ctx) =>
      ctx?.artistIndex?.labelFor?.(value, { lang: isCn ? "cn" : "en", single: true }) ||
      value,
  },

  // The work / exhibition a tag points at. Only meaningful for tag-only
  // collections (image, video, web) where the index can resolve the tag.
  related: {
    label: { en: "Related to", cn: "关联" },
    allLabel: { en: "Related: All", cn: "关联：全部" },
    getValues: (row, ctx) => {
      const source = resolveSource(row, ctx.index);
      if (!source) return [];
      return [`${source.kind || "artwork"}${SOURCE_SEP}${text(source.title)}`];
    },
    optionLabel: (value, isCn) => {
      const [kind, title] = String(value).split(SOURCE_SEP);
      const base = sourceKindLabel(kind, isCn);
      return title ? `${base}: ${title}` : base;
    },
  },

  type: {
    label: { en: "Type", cn: "类型" },
    allLabel: { en: "Type: All", cn: "类型：全部" },
    // The site's own vocabulary (meta.formTypes) folds "Video" and "录像" onto
    // one value, and the label follows the UI language.
    getValues: (row, ctx) => {
      const value = text(row?.type);
      if (!value) return [];
      return [ctx.termIndex?.keyOf?.(value) || value];
    },
    optionLabel: (value, isCn, ctx) =>
      ctx?.termIndex?.labelFor?.(value, { lang: isCn ? "cn" : "en", single: true }) || value,
  },

  tag_source: {
    label: { en: "Source", cn: "来源" },
    allLabel: { en: "Source: All", cn: "来源：全部" },
    getValues: (row) => [row?.tag_source],
  },

  series: {
    label: { en: "Series", cn: "系列" },
    allLabel: { en: "Series: All", cn: "系列：全部" },
    getValues: (row) => [row?.series, row?.series_title],
  },

  category: {
    label: { en: "Category", cn: "分类" },
    allLabel: { en: "Category: All", cn: "分类：全部" },
    getValues: (row) => [row?.category],
  },

  year: {
    label: { en: "Year", cn: "年份" },
    allLabel: { en: "Year: All", cn: "年份：全部" },
    getValues: (row) => [
      row?.year || yearOf(row?.date_start) || yearOf(row?.date) || yearOf(row?.date_end),
    ],
  },

  // The page follows the UI language: an English page lists the EN records,
  // a Chinese page lists the CN ones. The editor can still switch to All.
  language: {
    label: { en: "Language", cn: "语言" },
    allLabel: { en: "Language: All", cn: "语言：全部" },
    getValues: (row) => [String(row?.language || "").toUpperCase()],
    optionLabel: (value, isCn) => {
      const v = String(value).toUpperCase();
      if (v === "CN") return isCn ? "中文" : "Chinese";
      if (v === "EN") return isCn ? "英文" : "English";
      return value;
    },
    defaultValue: (isCn) => (isCn ? "CN" : "EN"),
  },

  status: {
    label: { en: "Status", cn: "状态" },
    allLabel: { en: "Status: All", cn: "状态：全部" },
    getValues: (row) => [row?.status],
  },
};

/** Per collection: the facets that make sense, in toolbar order. */
export const ENTITY_FACETS = {
  artwork: ["language", "artist", "series", "year"],
  exhibition: ["language", "artist", "type", "year"],
  event: ["language", "artist", "type", "year"],
  writing: ["language", "type", "category", "year"],
  bibliography: ["language", "artist", "year"],
  series: ["artist", "year"],
  resume: ["language", "artist", "year"],
  about: ["language", "artist"],
  enquire: ["status"],
  image: ["artist", "related", "type"],
  video: ["artist", "related", "type", "tag_source"],
  web: ["artist", "related", "type"],
};
