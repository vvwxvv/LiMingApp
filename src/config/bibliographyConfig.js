import { L } from "@/components/labels/common_labels";
import BibliographyForm from "@/modules/manager/components/forms/BibliographyForm";
import BibliographyEditForm from "@/modules/manager/components/forms/BibliographyEditForm";
import { createComprehensiveBibliographyExport } from "@/modules/manager/utils/bibliographyExportUtils";

const bibliographyLabels = {
  page: { title: L.bibliography, subtitle: { en: "Bibliography", cn: "书目" }, description: { en: "Manage bibliography entries", cn: "管理书目条目" } },
  fields: {
    title: L.title, subtitle: L.subtitle, cover_img_url: L.cover_image, author: L.author, type: L.type,
    year: L.year, date: L.date, published_at: L.published_at, related_exhibition: L.related_gallery_exhibition,
    related_artist: L.related_artist, pdf_url: L.pdf_url, web_url: L.web_url, video_url: L.video_url,
    order: L.order_sort, language: L.language, mark: L.mark,
  },
  UI_TEXT: { create: { en: "Create", cn: "新建" }, edit: L.edit, delete: L.delete, save: L.save, cancel: L.cancel, confirmDelete: L.confirm_delete },
};

export const bibliographyConfig = {
  itemUrl: "bibliography", schemaName: "Bibliography",
  api: {
    endpoints: { base: "/api/bibliography", create: "/api/bibliography", update: (id) => `/api/bibliography/${id}`, delete: (id) => `/api/bibliography/${id}`, list: "/api/bibliography", detail: (id) => `/api/bibliography/${id}`, upload: "/api/upload" },
    methods: { create: "POST", update: "PUT", delete: "DELETE", list: "GET", detail: "GET", upload: "POST" },
    headers: { "Content-Type": "application/json" }, uploadHeaders: {}, languageParam: "language", defaultLimit: 10000,
    config: { enablePagination: false, enableSearch: true, enableSorting: true, defaultPageSize: 10000, maxPageSize: 10000, defaultSortField: "year", defaultSortOrder: -1, collectionName: "Bibliography" },
  },
  page: { title: bibliographyLabels.page.title, subtitle: bibliographyLabels.page.subtitle, description: bibliographyLabels.page.description },
  fields: {
    imagesField: ["cover_img_url"], urlField: ["cover_img_url", "pdf_url", "web_url", "video_url"], arrayFields: ["related_exhibition", "related_artist"], requiredFields: [],
    searchableFields: ["title", "author", "type", "year", "subtitle", "date", "published_at"],
    sortableFields: ["year", "title", "author", "type"], filterableFields: ["type", "year", "author", "language"],
    mainFields: ["title", "author", "year", "type"], expandedFields: ["subtitle", "date", "published_at", "related_exhibition", "related_artist"],
    dataField: ["title", "subtitle", "cover_img_url", "author", "type", "year", "date", "published_at", "related_exhibition", "related_artist", "pdf_url", "web_url", "video_url", "order", "language", "mark"],
    fieldShowOrder: ["title", "subtitle", "cover_img_url", "author", "type", "year", "date", "published_at", "related_exhibition", "related_artist", "pdf_url", "web_url", "video_url", "order", "language", "mark"],
    validFields: ["id", "title", "subtitle", "cover_img_url", "author", "type", "year", "date", "published_at", "related_exhibition", "related_artist", "pdf_url", "web_url", "video_url", "order", "language", "mark", "updatedAt"],
  },
  components: { createFormComponent: BibliographyForm, editFormComponent: BibliographyEditForm },
  settings: { useLanguage: true, languageField: "language", pagination: { defaultPageSize: 20, pageSizeOptions: [10, 20, 50, 100] }, upload: { maxFileSize: 10485760, acceptedFormats: ["image/jpeg", "image/png", "image/webp", "image/gif"], uploadPath: "/uploads/bibliography/" }, display: { cardImageAspectRatio: "aspect-square", defaultImagePlaceholder: "/placeholder.png", showFieldLabels: true, showExpandArrow: true, showDetailButton: true } },
  filters: [],
  typeOptions: [],
  statusOptions: [],
  sortOptions: {},
  display: {},
  labels: bibliographyLabels, typeOptions: [],
  languageOptions: [{ value: "CN", label_en: "Chinese", label_cn: "中文" }, { value: "EN", label_en: "English", label_cn: "英文" }],
};

export default bibliographyConfig;

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
/**
 * ===========================================================================
 * WHAT   Bibliography — manager list config
 * USED   /manager/bibliography  ->  <ManagerCollectionLayout config={...} />  (List only)
 * LOGIC  A page passes this object to the shared layout. The layout reads
 *        fields, then filters, grouping, rows/cards. Filters are derived from
 *        the filter list in this file (or a *_FILTER_FIELDS block). Nothing
 *        else imports this file.
 * EDIT   The *_FIELDS / *_FILTER_FIELDS / ROUTES blocks at the top, then the
 *        view options below.
 * ===========================================================================
 */

/**
 * Bibliography — editorial manager list config.
 * This collection is the reference design for the shared layout, so its
 * config is the closest mirror of the original page.
 */
export const bibliographyManagerConfig = {
  ui: { layout: "collection" },
  key: "bibliography",
  api: "/api/bibliography",
  title: { en: "Bibliography", cn: "文献" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#4A6FA5",

  createHref: "/manager/bibliography/create",
  batchEditHref: "/manager/bibliography/batch_edit",
  editHref: (id) => `/manager/bibliography/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveBibliographyExport(rows, isCn),

  languageField: "language",

  primaryField: "title",
  orderKey: "order",
  subtitleField: "subtitle",
  metaFields: ["type", "year", "author"],
  coverField: "cover_img_url",
  captionFields: ["author", "type", "year"],
  links: [
    { field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true },
    { field: "pdf_url", label: { en: "PDF", cn: "PDF" } },
    { field: "video_url", label: { en: "Video", cn: "视频" } },
  ],
  related: [
    { field: "related_artist", label: { en: "Artists", cn: "艺术家" }, max: 3 },
    { field: "related_exhibition", label: { en: "Exhibitions", cn: "展览" }, max: 2 },
  ],

  searchPlaceholder: {
    en: "Search title, author, year…",
    cn: "搜索标题、作者、年份…",
  },
  searchFields: [
    "title",
    "subtitle",
    "author",
    "type",
    "year",
    "date",
    "published_at",
    "related_artist",
    "related_exhibition",
  ],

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
  ],

  extraLinks: [
    { href: "/manager/bibliography/reorder", label: { en: "Reorder", cn: "拖拽排序" } },
  ],

  emptyMessage: { en: "No bibliography entries yet.", cn: "暂无文献条目。" },
  accordionOver: 10,
};
