import { L } from "@/components/labels/common_labels";
import AboutEditForm from "@/modules/manager/components/forms/AboutEditForm";
import AboutForm from "@/modules/manager/components/forms/AboutForm";

// aboutConfig.js

// ============================================================
// LABELS CONFIGURATION
// ============================================================
const aboutLabels = {
  // Page labels
  page: {
    title: L.about,
    subtitle: L.about_information,
    description: L.manage_about_information,
  },

  // Field labels — one entry per editable Prisma field
  fields: {
    portrait_image_url: L.portrait_image_url,
    artist: L.artist,
    caption: L.caption,
    introductions: L.introduction,
    pdf_url: L.pdf_url,           // 新增
    web_url: L.website_url,       // 新增
    language: L.language,
    order: L.order_sort,
    mark: L.mark,
  },

  // UI Text
  UI_TEXT: {
    aboutManagement: L.about_management,
    create: L.create_item,
    edit: L.edit,
    delete: L.delete,
    save: L.save,
    cancel: L.cancel,
    confirmDelete: L.confirm_delete,
    noData: L.no_data_available,
  },
};

// Helper function to get labels
// ============================================================
// FIELD GROUPS CONFIGURATION
// ============================================================
// ============================================================
// MAIN CONFIGURATION
// ============================================================
export const aboutConfig = {
  // Schema identifier
  itemUrl: "about",
  schemaName: "About",

  // API Configuration
  api: {
    endpoints: {
      base: '/api/about',
      create: '/api/about',
      update: (id) => `/api/about/${id}`,
      delete: (id) => `/api/about/${id}`,
      list: '/api/about',
      detail: (id) => `/api/about/${id}`,
    },
    methods: {
      create: 'POST',
      update: 'PUT',
      delete: 'DELETE',
      list: 'GET',
      detail: 'GET',
    },
    headers: {
      'Content-Type': 'application/json',
    },
    config: {
      enablePagination: false,
      enableSearch: true,
      enableSorting: true,
      defaultSortField: 'order',
      defaultSortOrder: -1,
      collectionName: 'About',
    },
  },

  // Page Configuration
  page: {
    title: aboutLabels.page.title,
    subtitle: aboutLabels.page.subtitle,
    description: aboutLabels.page.description,
  },

  // Field Configuration
  fields: {
    searchableFields: ['artist', 'caption', 'pdf_url', 'web_url'],  // 新增 pdf_url, web_url
    sortableFields: ['order'],
    filterableFields: ['language'],
    mainFields: ['artist', 'caption', 'language'],
    expandedFields: ['introductions', 'mark'],
    arrayFields: ['introductions'],
    validFields: [
      'id', 'portrait_image_url', 'artist', 'caption',
      'introductions', 'pdf_url', 'web_url',          // 新增
      'language', 'order', 'mark'
    ],
  },

  // Component Configuration
  components: {
    createFormComponent: AboutForm,
    editFormComponent: AboutEditForm,
  },

  // Labels Configuration
  filters: [],
  settings: { useLanguage: true, languageField: "language", pagination: { defaultPageSize: 20, pageSizeOptions: [10, 20, 50, 100] }, display: { cardImageAspectRatio: "aspect-square", defaultImagePlaceholder: "/placeholder.png", showFieldLabels: true, showExpandArrow: true, showDetailButton: true } },
  typeOptions: [],
  statusOptions: [],
  sortOptions: {},
  display: {},
  labels: aboutLabels,

  // Language Options
  languageOptions: [
    { value: 'CN', label_en: 'Chinese', label_cn: '中文' },
    { value: 'EN', label_en: 'English', label_cn: '英文' },
  ],
};

// Export default

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
// ============================================================
// MANAGER LIST CONFIG (merged from collections/<name>ManagerConfig)
// ============================================================
// ===========================================================================
// WHAT   About — manager list config (List mode for /manager/about)
// USED   /manager/about -> ManagerCollectionLayout when the page's LAYOUT is
//        "collection". The rich editor (ManagerAboutLayout) is the "special"
//        layout and stays available via the page's LAYOUT switch.
// ===========================================================================

export const aboutManagerConfig = {
  ui: { layout: "about" },
  key: "about",
  api: "/api/about",
  title: { en: "About", cn: "关于" },
  accentColor: "#8B6B4A",

  createHref: "/manager/about/create",
  batchEditHref: "/manager/about/batch_edit",
  editHref: (id) => "/manager/about/" + id + "/edit",

  languageField: "language",
  primaryField: "artist",
  subtitleField: "caption",
  metaFields: [],
  bodyField: "caption",
  coverField: "portrait_image_url",
  captionFields: ["artist"],

  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [{ key: "artist", label: { en: "Artist", cn: "艺术家" } }],
  },

  searchPlaceholder: { en: "Search artist, caption…", cn: "搜索艺术家、说明…" },
  searchFields: ["artist", "caption"],
  filters: [],
  groupBy: {
    default: "none",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [],
  },
  emptyMessage: { en: "No about entries yet.", cn: "暂无关于条目。" },
};
