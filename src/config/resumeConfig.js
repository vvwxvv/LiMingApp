import { L } from "@/components/labels/common_labels";
import ResumeForm from "@/modules/manager/components/forms/ResumeForm";
import ResumeEditForm from "@/modules/manager/components/forms/ResumeEditForm";
import { createComprehensiveResumeExport } from "@/modules/manager/utils/resumeExportUtils";

const resumeLabels = {
  page: { title: L.resume, subtitle: { en: "Resume", cn: "履历" }, description: { en: "Manage resume entries", cn: "管理履历条目" } },
  fields: { artist: L.artist, year: L.year, start_date: L.start_date, end_date: L.end_date, type: L.type, description: L.description, introduction: L.introduction, mark: L.mark, language: L.language },
  UI_TEXT: { create: { en: "Create", cn: "新建" }, edit: L.edit, delete: L.delete, save: L.save, cancel: L.cancel, confirmDelete: L.confirm_delete },
};

export const resumeConfig = {
  itemUrl: "resume", schemaName: "Resume",
  api: {
    endpoints: { base: "/api/resume", create: "/api/resume", update: (id) => `/api/resume/${id}`, delete: (id) => `/api/resume/${id}`, list: "/api/resume", detail: (id) => `/api/resume/${id}` },
    methods: { create: "POST", update: "PUT", delete: "DELETE", list: "GET", detail: "GET" },
    headers: { "Content-Type": "application/json" }, uploadHeaders: {}, languageParam: "language", defaultLimit: 10000,
    config: { enablePagination: false, enableSearch: true, enableSorting: true, defaultPageSize: 10000, maxPageSize: 10000, defaultSortField: "year", defaultSortOrder: -1, collectionName: "Resume" },
  },
  page: { title: resumeLabels.page.title, subtitle: resumeLabels.page.subtitle, description: resumeLabels.page.description },
  fields: {
    imagesField: [], urlField: [], arrayFields: ["introduction"], requiredFields: [],
    searchableFields: ["artist", "year", "type", "description", "start_date", "end_date"],
    sortableFields: ["year", "artist", "type"], filterableFields: ["type", "language"],
    mainFields: ["artist", "type", "year"], expandedFields: ["start_date", "end_date", "description", "introduction"],
    dataField: ["artist", "year", "start_date", "end_date", "type", "description", "introduction", "mark", "language"],
    fieldShowOrder: ["artist", "type", "year", "start_date", "end_date", "description", "introduction", "mark", "language"],
    validFields: ["id", "artist", "year", "start_date", "end_date", "type", "description", "introduction", "mark", "language", "updatedAt"],
  },
  components: { createFormComponent: ResumeForm, editFormComponent: ResumeEditForm },
  settings: { useLanguage: true, languageField: "language", pagination: { defaultPageSize: 20, pageSizeOptions: [10, 20, 50, 100] }, display: { cardImageAspectRatio: "aspect-square", defaultImagePlaceholder: "/placeholder.png", showFieldLabels: true, showExpandArrow: true, showDetailButton: true } },
  filters: [],
  typeOptions: [],
  statusOptions: [],
  sortOptions: {},
  display: {},
  labels: resumeLabels, typeOptions: [],
  languageOptions: [{ value: "CN", label_en: "Chinese", label_cn: "中文" }, { value: "EN", label_en: "English", label_cn: "英文" }],
};
export default resumeConfig;

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
/**
 * ===========================================================================
 * WHAT   Resume — manager list config
 * USED   /manager/resume  ->  <ManagerCollectionLayout config={...} />  (List only)
 * LOGIC  A page passes this object to the shared layout. The layout reads
 *        fields, then filters, grouping, rows/cards. Filters are derived from
 *        the filter list in this file (or a *_FILTER_FIELDS block). Nothing
 *        else imports this file.
 * EDIT   The *_FIELDS / *_FILTER_FIELDS / ROUTES blocks at the top, then the
 *        view options below.
 * ===========================================================================
 */

/**
 * Resume — editorial manager list config.
 * Resume records have no `title` and no cover: the exhibition description is
 * the primary line, type + date sit under it, and the row stays single-column.
 */
// `type` is a bilingual value ({ cn, en } or a string); the fallback headline
// only needs the language-agnostic text.
const formatTypeLabel = (value) => {
  if (!value) return "";
  if (typeof value === "object") return String(value.en || value.cn || "").trim();
  return String(value).trim();
};

// Some imported rows store the epoch for "no date" (1970-01-01T00:00:00.000Z).
// Treat it as empty so the list never shows a fake 1970 date.
const isPlaceholderDate = (value) => /^1970-01-01T00:00:00(\.000)?Z?$/i.test(value);

const dateRange = (item) => {
  const rawStart = String(item?.start_date || "").trim();
  const rawEnd = String(item?.end_date || "").trim();
  const start = isPlaceholderDate(rawStart) ? "" : rawStart;
  const end = isPlaceholderDate(rawEnd) ? "" : rawEnd;
  if (start && end && start !== end) return `${start} – ${end}`;
  return start || end || "";
};

export const resumeManagerConfig = {
  ui: { layout: "collection" },
  key: "resume",
  api: "/api/resume",
  title: { en: "Resume", cn: "履历" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#5A6B7B",

  createHref: "/manager/resume/create",
  batchEditHref: "/manager/resume/batch_edit",
  editHref: (id) => `/manager/resume/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveResumeExport(rows, isCn),

  languageField: "language",

  // Headline = the exhibition itself (title · venue · city), NOT the artist
  // name: every row on an artist site carries the same name, so it told the
  // reader nothing. `artist` stays the fallback for rows without a description.
  primaryField: "description",
  primaryResolver: (item) => {
    const description = String(item?.description || "").trim();
    if (description) return description;
    return [item?.artist, formatTypeLabel(item?.type)].filter(Boolean).join(" · ");
  },
  primaryItalic: false,
  metaFields: ["type"],
  metaResolver: (item) => dateRange(item) || String(item?.year || "").trim(),
  // No body line: the description is the headline now, and re-printing it
  // under itself would only repeat the row.
  bodyField: null,
  coverField: null,

  searchPlaceholder: {
    en: "Search artist, type, year, description…",
    cn: "搜索艺术家、类型、年份、描述…",
  },
  searchFields: ["artist", "type", "year", "description", "start_date", "end_date"],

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

  emptyMessage: { en: "No resume entries yet.", cn: "暂无履历条目。" },
  accordionOver: 10,
};
