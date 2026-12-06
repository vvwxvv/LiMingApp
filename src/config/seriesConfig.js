import { L } from "@/components/labels/common_labels";
import SeriesForm from "@/modules/manager/components/forms/SeriesForm";
import SeriesEditForm from "@/modules/manager/components/forms/SeriesEditForm";
import { createComprehensiveSeriesExport } from "@/modules/manager/utils/seriesExportUtils";

const seriesLabels = {
  page: { title: L.series, subtitle: { en: "Series", cn: "系列" }, description: { en: "Manage series entries", cn: "管理系列条目" } },
  fields: { cover_img_url: L.cover_image, artist: L.artist, title: L.title, type: L.type, medium: L.medium, year: L.year, caption: L.caption, credits: L.credits_ack, special_thanks: L.special_thanks_thanks, introduction: L.introduction, order: L.order_sort, mark: L.mark, tag: L.tag, language: L.language },
  UI_TEXT: { create: { en: "Create", cn: "新建" }, edit: L.edit, delete: L.delete, save: L.save, cancel: L.cancel, confirmDelete: L.confirm_delete },
};

export const seriesConfig = {
  itemUrl: "series", schemaName: "Series",
  api: {
    endpoints: { base: "/api/series", create: "/api/series", update: (id) => `/api/series/${id}`, delete: (id) => `/api/series/${id}`, list: "/api/series", detail: (id) => `/api/series/${id}`, upload: "/api/upload" },
    methods: { create: "POST", update: "PUT", delete: "DELETE", list: "GET", detail: "GET", upload: "POST" },
    headers: { "Content-Type": "application/json" }, uploadHeaders: {}, languageParam: "language", defaultLimit: 10000,
    config: { enablePagination: false, enableSearch: true, enableSorting: true, defaultPageSize: 10000, maxPageSize: 10000, defaultSortField: "year", defaultSortOrder: -1, collectionName: "Series" },
  },
  page: { title: seriesLabels.page.title, subtitle: seriesLabels.page.subtitle, description: seriesLabels.page.description },
  fields: {
    imagesField: ["cover_img_url"], urlField: ["cover_img_url"], arrayFields: ["introduction", "tag"], requiredFields: [],
    searchableFields: ["title", "artist", "type", "medium", "year", "caption"],
    sortableFields: ["year", "title", "artist", "type"], filterableFields: ["type", "medium", "year", "language"],
    mainFields: ["title", "artist", "year", "type"], expandedFields: ["medium", "caption", "credits", "special_thanks", "introduction"],
    dataField: ["cover_img_url", "artist", "title", "type", "medium", "year", "caption", "credits", "special_thanks", "introduction", "order", "mark", "tag", "language"],
    fieldShowOrder: ["cover_img_url", "title", "artist", "type", "medium", "year", "caption", "credits", "special_thanks", "introduction", "order", "mark", "tag", "language"],
    validFields: ["id", "cover_img_url", "artist", "title", "type", "medium", "year", "caption", "credits", "special_thanks", "introduction", "order", "mark", "tag", "language", "updatedAt"],
  },
  components: { createFormComponent: SeriesForm, editFormComponent: SeriesEditForm },
  settings: { useLanguage: true, languageField: "language", pagination: { defaultPageSize: 20, pageSizeOptions: [10, 20, 50, 100] }, upload: { maxFileSize: 10485760, acceptedFormats: ["image/jpeg", "image/png", "image/webp", "image/gif"], uploadPath: "/uploads/series/" }, display: { cardImageAspectRatio: "aspect-square", defaultImagePlaceholder: "/placeholder.png", showFieldLabels: true, showExpandArrow: true, showDetailButton: true } },
  filters: [],
  typeOptions: [],
  statusOptions: [],
  sortOptions: {},
  display: {},
  labels: seriesLabels, typeOptions: [],
  languageOptions: [{ value: "CN", label_en: "Chinese", label_cn: "中文" }, { value: "EN", label_en: "English", label_cn: "英文" }],
};
export default seriesConfig;

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
/**
 * ===========================================================================
 * WHAT   Series — manager list config
 * USED   /manager/series  ->  <ManagerCollectionLayout config={...} />  (List only)
 * LOGIC  A page passes this object to the shared layout. The layout reads
 *        fields, then filters, grouping, rows/cards. Filters are derived from
 *        the filter list in this file (or a *_FILTER_FIELDS block). Nothing
 *        else imports this file.
 * EDIT   The *_FIELDS / *_FILTER_FIELDS / ROUTES blocks at the top, then the
 *        view options below.
 * ===========================================================================
 */

/**
 * Series — editorial manager list config.
 * See `layouts/ManagerCollectionLayout.jsx` for the layout contract.
 */
export const seriesManagerConfig = {
  ui: { layout: "collection" },
  key: "series",
  api: "/api/series",
  title: { en: "Series", cn: "系列" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#2E7D6B",

  createHref: "/manager/series/create",
  batchEditHref: "/manager/series/batch_edit",
  editHref: (id) => `/manager/series/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveSeriesExport(rows, isCn),

  languageField: "language",

  primaryField: "title",
  orderKey: "order",
  subtitleField: "artist",
  metaFields: ["type", "medium", "year"],
  bodyField: "caption",
  bodyFields: ["introduction"],
  coverField: "cover_img_url",
  captionFields: ["type", "year"],
  // Card (grid) view so /manager/series matches the artwork collection UI.
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [
      { key: "type", label: { en: "Type", cn: "类型" } },
      { key: "medium", label: { en: "Medium", cn: "媒介" } },
      { key: "year", label: { en: "Year", cn: "年份" } },
    ],
  },
  related: [{ field: "tag", label: { en: "Tags", cn: "标签" }, max: 4 }],

  searchPlaceholder: {
    en: "Search title, artist, type, medium…",
    cn: "搜索标题、艺术家、类型、媒介…",
  },
  searchFields: ["title", "artist", "type", "medium", "year", "caption", "tag"],

  filters: [
    {
      field: "type",
      allLabel: { en: "Type: All", cn: "类型：全部" },
      ariaLabel: { en: "Filter by type", cn: "按类型筛选" },
      width: 100,
    },
    {
      field: "year",
      allLabel: { en: "Year: All", cn: "年份：全部" },
      ariaLabel: { en: "Filter by year", cn: "按年份筛选" },
      width: 60,
      sort: "numericDesc",
    },
    {
      field: "tag",
      allLabel: { en: "Tag: All", cn: "标签：全部" },
      ariaLabel: { en: "Filter by tag", cn: "按标签筛选" },
      width: 90,
    },
  ],

  extraLinks: [
    { href: "/manager/series/reorder", label: { en: "Reorder", cn: "拖拽排序" } },
  ],

  emptyMessage: { en: "No series yet.", cn: "暂无系列。" },
  accordionOver: 10,
};
