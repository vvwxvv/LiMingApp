/**
 * tagFacetConfig.js — group-by configs for the tag-resolved dimensions.
 *
 * Image, video and web rows have no artist column: `tag_en` / `tag_cn` names a
 * work or the exhibition that work was in, and buildImageSourceIndex() resolves
 * it. These two helpers turn those resolvers into the group config shape
 * BatchGroupList already understands, so "group by Artist" and "group by
 * Work / Exhibition" behave like every other dimension instead of a special case.
 *
 * USED  const resolvers = makeTagResolvers(index, isCn);
 *       getBatchGroupOptions("video", isCn, {
 *         artist: indexArtistFacet(resolvers, isCn),
 *         related: indexRelatedFacet(resolvers, isCn),
 *       })
 */

import { SOURCE_SEP, sourceKindLabel } from "./batchFacetDefs";
import { GROUP_CONFIGS } from "@/modules/manager/config/schemaBatchGroupConfig";

const shared = () => ({
  icon: GROUP_CONFIGS.tag.icon,
  sortType: "alpha",
  sortDefaultDir: "asc",
  sortAscLabel: "A \u2192 Z",
  sortDescLabel: "Z \u2192 A",
  showIcon: false,
  meta: (group) => (group.meta.size ? [...group.meta].slice(0, 3).join(" \u00b7 ") : ""),
});

/** "Group by artist" for a tag-only collection. */
export function indexArtistFacet({ artistOf, labelFor } = {}, isCn = false) {
  return {
    ...shared(),
    noGroupKey: "__NO_ARTIST__",
    noGroupLabel: isCn ? "（未匹配艺术家）" : "(No Artist)",
    groupsLabel: isCn ? "艺术家" : "artists",
    itemsLabel: isCn ? "项" : "items",
    searchPlaceholder: isCn ? "搜索艺术家…" : "Search artist\u2026",
    emptyLabel: isCn ? "没有匹配的艺术家" : "No artists match your search",
    getKey: (row) => String(artistOf?.(row) || "").toLowerCase(),
    augmentGroup: (group, row) => {
      const name = String(artistOf?.(row) || "");
      if (name.length > group._rawVal.length) group._rawVal = name;
      if (row.type) group.meta.add(row.type);
    },
    getDisplay: (group) => ({
      primary: labelFor?.(group._rawVal) || group._rawVal || "\u2014",
      secondary: "",
      meta: group.meta.size ? [...group.meta].slice(0, 3).join(" \u00b7 ") : "",
      showIcon: false,
    }),
    canSearch: (group, q) => !group.noGroup && String(group._rawVal).toLowerCase().includes(q),
  };
}

/**
 * Resolvers for a plain `artist` column (artwork, series, bibliography, résumé,
 * exhibition, event, about). The pair index folds "李明" onto "Li Ming" so the
 * group header and the filter value agree, and the label follows the UI
 * language ("李明 / Li Ming" in Chinese).
 */
export function rowArtistResolvers(nameIndex, isCn = false) {
  return {
    artistOf: (row) => nameIndex?.keyOf?.(row?.artist || "") || String(row?.artist || ""),
    labelFor: (name) =>
      nameIndex?.labelFor?.(name, { lang: isCn ? "cn" : "en", single: true }) || name || "",
  };
}

/**
 * Group-by config for a bilingual term column (`type`), using the site's own
 * vocabulary so "Video" and "录像" land in ONE group labelled with the UI
 * language — the same value the filter shows.
 */
export function termFieldFacet(field, termIndex, isCn = false) {
  const rawOf = (row) => {
    const value = String(row?.[field] ?? "").trim();
    if (!value) return "";
    return termIndex?.keyOf?.(value) || value;
  };
  return {
    noGroupKey: `__NO_${String(field).toUpperCase()}__`,
    noGroupLabel: isCn ? "（无类型）" : `(No ${field})`,
    getKey: (row) => rawOf(row).toLowerCase(),
    augmentGroup: (group, row) => {
      const value = rawOf(row);
      if (value && !group._rawVal) group._rawVal = value;
    },
    getDisplay: (group) => ({
      primary:
        termIndex?.labelFor?.(group._rawVal, { lang: isCn ? "cn" : "en", single: true }) ||
        group._rawVal ||
        "\u2014",
      secondary: "",
      meta: group.meta.size ? [...group.meta].slice(0, 3).join(" \u00b7 ") : "",
      showIcon: false,
    }),
    canSearch: (group, q) =>
      !group.noGroup && String(group._rawVal).toLowerCase().includes(q),
  };
}

/** Encode one resolved source the same way the filter facet does. */
const sourceValue = (source) =>
  source ? `${source.kind || "artwork"}${SOURCE_SEP}${String(source.title || "").trim()}` : "";

/** "Group by the work / exhibition this row belongs to". */
export function indexRelatedFacet({ sourceOf } = {}, isCn = false) {
  const valueOf = (row) => sourceValue(sourceOf?.(row));
  return {
    ...shared(),
    noGroupKey: "__NO_RELATED__",
    noGroupLabel: isCn ? "（未匹配作品或展览）" : "(No Work or Exhibition)",
    groupsLabel: isCn ? "关联" : "groups",
    itemsLabel: isCn ? "项" : "items",
    searchPlaceholder: isCn ? "搜索作品或展览…" : "Search work or show\u2026",
    emptyLabel: isCn ? "没有匹配的作品或展览" : "No works or exhibitions match",
    getKey: (row) => valueOf(row).toLowerCase(),
    augmentGroup: (group, row) => {
      const value = valueOf(row);
      if (value.length > group._rawVal.length) group._rawVal = value;
      if (row.type) group.meta.add(row.type);
    },
    getDisplay: (group) => {
      const [kind, title] = String(group._rawVal || "").split(SOURCE_SEP);
      const label = kind ? sourceKindLabel(kind, isCn) : "";
      return {
        primary: title ? `${label}: ${title}` : label || "\u2014",
        secondary: "",
        meta: group.meta.size ? [...group.meta].slice(0, 3).join(" \u00b7 ") : "",
        showIcon: false,
      };
    },
    canSearch: (group, q) => !group.noGroup && String(group._rawVal).toLowerCase().includes(q),
  };
}

