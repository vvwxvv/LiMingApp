/**
 * ===========================================================================
 * WHAT   Which facets a batch-edit page can filter on, and how one row
 *        answers them.
 * USED   /manager/<collection>/batch_edit -> BatchEditLayout -> useBatchFilters
 *         and BatchFilterBar.
 * LOGIC  A facet is a small object: { key, label, allLabel, getValues(row) }.
 *        getValues returns an ARRAY because one row can answer several values
 *        (an image of a group show belongs to every artist in that show; a tag
 *        can resolve to a work and, through it, to the show it was in).
 *
 *        Defaults follow NEXT_PUBLIC_APP_TYPE:
 *          Artist Website   the artist facet starts OFF (one artist is not a
 *                           filter; the editor can still switch it on)
 *          Gallery / Project the artist facet starts ON
 *          unknown          treated like a gallery
 *
 *        Image / video / web rows carry no artist column; their `tag_en` /
 *        `tag_cn` is resolved through buildImageSourceIndex, so the facets show
 *        the work or the exhibition the asset belongs to.
 *
 * EDIT   Add a facet to FACETS, then list its key in ENTITY_FACETS.
 * ===========================================================================
 */
import { getAppTypeKind } from "@/utils/artistUtils";
import { ENTITY_FACETS, FACETS, key, text } from "./batchFacetDefs";

/** localStorage key prefix; one entry per collection. */
const STORAGE_PREFIX = "lm.batchFilters.";

/** Most facet values kept per dimension (rows are already in memory). */
const MAX_OPTIONS = 300;


/**
 * Distinct values across the rows, most frequent first.
 * @returns {Array<{ value: string, count: number }>}
 */
function collectOptions(rows, getValues) {
  const counts = new Map();
  for (const row of rows) {
    for (const raw of getValues(row) || []) {
      const value = text(raw);
      if (!value) continue;
      const k = key(value);
      const hit = counts.get(k);
      if (hit) hit.count += 1;
      else counts.set(k, { value, count: 1 });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, MAX_OPTIONS);
}

/**
 * Facet specs for one page.
 *
 * @param {string} entity      e.g. "image"
 * @param {boolean} isCn
 * @param {object} [context]   { rows, index }  index = buildImageSourceIndex()
 * @returns {Array<{ key, label, allLabel, options, getValues }>}
 */
export function getBatchFilterSpecs(
  entity,
  isCn = false,
  { rows = [], index = null, artistIndex = null, termIndex = null } = {}
) {
  const lang = isCn ? "cn" : "en";
  const list = rows || [];
  return (ENTITY_FACETS[entity] || [])
    .map((facetKey) => {
      const facet = FACETS[facetKey];
      if (!facet) return null;
      const getValues = (row) => facet.getValues(row, { index, isCn, artistIndex, termIndex });
      const options = collectOptions(list, getValues).map(({ value, count }) => ({
        value,
        count,
        label: facet.optionLabel
          ? facet.optionLabel(value, isCn, { index, isCn, artistIndex, termIndex })
          : value,
      }));
      return {
        key: facetKey,
        label: facet.label[lang],
        allLabel: facet.allLabel[lang],
        options,
        getValues,
        // Facets that pre-select a value (language) so the page opens on the
        // records that belong to the current UI language.
        defaultValue: facet.defaultValue ? facet.defaultValue(isCn) : undefined,
        // Language-less records (image / video / web rows, or an unlabelled
        // row) belong to neither language: keep them visible instead of
        // silently dropping them behind the language filter.
        passIfEmpty: facetKey === "language",
      };
    })
    .filter((spec) => spec && spec.options.length > 0);
}

/**
 * The facets that start switched on for this build.
 * Artist Website -> everything except "artist"; Gallery / Project -> all.
 */
export function defaultFacetKeys(entity) {
  const keys = ENTITY_FACETS[entity] || [];
  if (getAppTypeKind() === "artist") return keys.filter((k) => k !== "artist");
  return [...keys];
}

/** Saved facet selection for one collection (null when the editor never chose). */
export function loadFacetKeys(entity) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + entity);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const keys = Array.isArray(parsed?.enabled) ? parsed.enabled.filter((k) => typeof k === "string") : null;
    return keys && keys.length ? keys : null;
  } catch {
    return null;
  }
}

/** Remember the editor's facet choice for this collection. */
export function saveFacetKeys(entity, keys) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_PREFIX + entity,
      JSON.stringify({ version: 1, enabled: keys })
    );
  } catch {
    /* private mode / quota: filters still work this session */
  }
}

/**
 * Keep only the rows that answer every active facet.
 * A row passes when any of its values equals the chosen value.
 */
export function applyBatchFilters(rows, specs = [], values = {}) {
  const active = (specs || []).filter((spec) => values[spec.key]);
  if (!active.length) return rows;
  return rows.filter((row) =>
    active.every((spec) => {
      const have = (spec.getValues(row) || []).filter(Boolean);
      if (spec.passIfEmpty && !have.length) return true;
      const wanted = key(values[spec.key]);
      return have.some((value) => key(value) === wanted);
    })
  );
}

