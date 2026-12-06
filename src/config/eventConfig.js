import { createComprehensiveEventExport } from "@/modules/manager/utils/eventExportUtils";
import { eventLabels, getEventLabel, pageLabels, displayLabels, fieldGroupLabels, fieldLabelsForComponents } from "@/components/labels/event_labels";
import { getFieldGroupsWithLabels } from "@/modules/manager/utils/forms/formFieldsUtils";
import { F } from "@/components/labels/common_labels";
import { eventTypes, languageOptions } from "@/modules/manager/utils/forms/formTypeUtils";

/* ---------- edit form config ---------- */
const getFieldGroupsEvent = (isCn = false) => {
  const fieldGroups = {
    BASIC: {
      title: fieldGroupLabels.basic.title(isCn),
      fields: [
        { key: "title" },
        { key: "subtitle" },
        { key: "year" },
        { key: "date_time" },
        { key: "type" },
        { key: "caption" },
        { key: "introduction" },
      ]
    },
    ADDITIONAL: {
      title: fieldGroupLabels.additional.title(isCn),
      fields: [
        { key: "venue" },
        { key: "address" },
        { key: "host" },
        { key: "support" },
        { key: "special_thanks" },
        { key: "related_artist" },
        { key: "web_url" },
        { key: "video_url" },
        { key: "mark" },
        { key: "order" },
        { key: "language" },
      ]
    },
    IMAGES: {
      title: fieldGroupLabels.images.title(isCn),
      fields: [
        { key: "cover_img_url" },
      ]
    }
  };
  
  return getFieldGroupsWithLabels('event', fieldGroups, isCn);
};

export const eventConfig = {
  // Schema identifier
  itemUrl: "event",
  schemaName: "Event",

  // API Configuration (matches Prisma model routes)
  api: {
    endpoints: {
      base: '/api/event',
      create: '/api/event',
      update: (id) => `/api/event?id=${id}`,
      delete: (id) => `/api/event?id=${id}`,
      list: '/api/event',
      detail: (id) => `/api/event?id=${id}`,
      upload: '/api/upload',
      bulk: '/api/event/bulk',
      reorder: '/api/event/reorder',
    },
    methods: {
      create: 'POST',
      update: 'PUT',
      delete: 'DELETE',
      list: 'GET',
      detail: 'GET',
      upload: 'POST',
      bulk: 'POST',
      reorder: 'PUT',
    },
    headers: {
      'Content-Type': 'application/json',
    },
    uploadHeaders: {},
    languageParam: 'language',
    defaultLimit: 10000,
    config: {
      enableSoftDelete: false,
      enablePagination: false,
      enableSearch: true,
      enableSorting: true,
      defaultPageSize: 10000,
      maxPageSize: 10000,
      defaultSortOrder: -1,
      defaultSortField: 'order',
      collectionName: 'Event'
    }
  },

  // Page Configuration
  page: {
    ...pageLabels,
  },

  // Field Configuration (aligned with Prisma Event model)
  fields: {
    imagesField: ["cover_img_url"],
    requiredFields: [],
    searchableFields: [
      "title", "subtitle", "caption", "introduction",
      "venue", "address", "type", "host", "support", 
      "special_thanks", "related_artist", "web_url", "video_url"
    ],
    sortableFields: ["title", "year", "date_time", "type", "venue", "order", "updatedAt"],
    dataField: [
      "cover_img_url", "title", "subtitle", "year", "date_time",
      "type", "host", "support", "special_thanks", "venue", "address",
      "caption", "introduction", "related_artist", "web_url", "video_url",
      "mark", "order", "language", "updatedAt"
    ],
    fieldShowOrder: [
      "cover_img_url", "title", "subtitle", "year", "date_time",
      "type", "host", "support", "special_thanks", "venue", "address",
      "caption", "introduction", "related_artist", "web_url", "video_url",
      "mark", "order", "language"
    ],
    urlField: ["cover_img_url", "web_url", "video_url"],
    arrayFields: ["introduction", "related_artist"],
    validFields: [
      '_id', 'id', 'cover_img_url', 'title', 'subtitle',
      'year', 'date_time', 'type', 'host', 'support',
      'special_thanks', 'venue', 'address', 'caption', 'introduction',
      'related_artist', 'web_url', 'video_url', 'mark', 'order', 
      'language', 'updatedAt'
    ],
    filterableFields: ["type", "year", "venue", "language", "host", "mark"],
    mainFields: ["type", "year", "venue"],
    expandedFields: ["caption", "introduction", "address", "host", "support", "special_thanks", "related_artist"],
  },

  // Component Configuration
  components: {
    createFormPath: '@/modules/manager/components/forms/EventForm',
    editFormPath: '@/modules/manager/components/forms/EventEditForm',
  },

  // Settings Configuration
  settings: {
    useLanguage: true,
    languageField: 'language',
    pagination: {
      defaultPageSize: 20,
      pageSizeOptions: [10, 20, 50, 100],
    },
    upload: {
      maxFileSize: 10 * 1024 * 1024,
      acceptedFormats: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      uploadPath: '/uploads/events/',
    },
    validation: {
      maxDescriptionLength: 1000,
      maxIntroductionLength: 1000,
      maxCreditLength: 500,
      numberRange: { min: 1900, max: 2100 },
      urlPattern: /^https?:\/\/.+/,
    },
    display: {
      cardImageAspectRatio: 'aspect-square',
      defaultImagePlaceholder: '/placeholder.png',
      showFieldLabels: true,
      showExpandArrow: true,
      showDetailButton: true,
    },
  },

  filters: [],
  statusOptions: [],
  labels: eventLabels,
  typeOptions: eventTypes,
  languageOptions: languageOptions,
  getFieldGroups: getFieldGroupsEvent,

  fieldMappings: {
    id: '_id',
    cover_img_url: 'cover_img_url',
    title: 'title',
    subtitle: 'subtitle',
    year: 'year',
    date_time: 'date_time',
    type: 'type',
    host: 'host',
    support: 'support',
    special_thanks: 'special_thanks',
    venue: 'venue',
    address: 'address',
    caption: 'caption',
    introduction: 'introduction',
    related_artist: 'related_artist',
    web_url: 'web_url',
    video_url: 'video_url',
    mark: 'mark',
    order: 'order',
    language: 'language',
    updatedAt: 'updatedAt'
  },

  fieldLabels: fieldLabelsForComponents,

  display: {
    ...displayLabels,
    columnSpacing: 20,
    imageClassName: 'aspect-square',
    minImageHeight: 180,
    imagePlaceholderColor: 'var(--surface-1)',
    imageErrorColor: 'var(--surface-1)',
    showExpandArrow: true,
    showDetailButton: true,
    showFieldLabels: false,
  },

  sortOptions: {
    title: {
      label_en: F.sort_by_title.en,
      label_cn: F.sort_by_title.cn,
      compareFn: (a, b) => (a.title || '').localeCompare(b.title || ''),
      defaultOrder: 'asc'
    },
    year: {
      label_en: F.sort_by_year.en,
      label_cn: F.sort_by_year.cn,
      compareFn: (a, b) => {
        const yearA = parseInt(a.year || '0') || 0;
        const yearB = parseInt(b.year || '0') || 0;
        return yearA - yearB;
      },
      defaultOrder: 'desc'
    },
    date_time: {
      label_en: "Sort by Date & Time",
      label_cn: "按日期时间排序",
      compareFn: (a, b) => {
        const dateA = new Date(a.date_time || 0);
        const dateB = new Date(b.date_time || 0);
        return dateA - dateB;
      },
      defaultOrder: 'desc'
    },
    venue: {
      label_en: F.sort_by_venue.en,
      label_cn: F.sort_by_venue.cn,
      compareFn: (a, b) => (a.venue || '').localeCompare(b.venue || ''),
      defaultOrder: 'asc'
    },
    order: {
      label_en: F.sort_by_order.en,
      label_cn: F.sort_by_order.cn,
      compareFn: (a, b) => {
        const orderA = parseInt(a.order) || 0;
        const orderB = parseInt(b.order) || 0;
        return orderA - orderB;
      },
      defaultOrder: 'asc'
    },
    updatedAt: {
      label_en: "Sort by Last Updated",
      label_cn: "按最后更新排序",
      compareFn: (a, b) => {
        const dateA = new Date(a.updatedAt || 0);
        const dateB = new Date(b.updatedAt || 0);
        return dateA - dateB;
      },
      defaultOrder: 'desc'
    }
  },
};

// Attach getLabel to eventConfig
eventConfig.getLabel = getEventLabel;

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
export const eventManagerConfig = {
  ui: { layout: "collection" },
  key: "event",
  api: "/api/event",
  title: { en: "Event", cn: "活动" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#B07A1E",

  createHref: "/manager/event/create",
  batchEditHref: "/manager/event/batch_edit",
  editHref: (id) => `/manager/event/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveEventExport(rows, isCn),

  languageField: "language",

  primaryField: "title",
  orderKey: "order",
  subtitleField: "subtitle",
  metaFields: ["type", "date_time"],
  metaResolver: (item) =>
    String(item?.date_time || "").trim() ? "" : String(item?.year || "").trim(),
  bodyField: "introduction",
  bodyFields: ["caption"],
  coverField: "cover_img_url",
  captionFields: ["type", "year"],
  // Card (grid) view so /manager/event matches the artwork collection UI.
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [
      { key: "type", label: { en: "Type", cn: "类型" } },
      { key: "year", label: { en: "Year", cn: "年份" } },
    ],
  },
  links: [
    { field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true },
    { field: "video_url", label: { en: "Video", cn: "视频" } },
  ],
  related: [{ field: "related_artist", label: { en: "Artists", cn: "艺术家" }, max: 3 }],

  searchPlaceholder: {
    en: "Search title, host, venue, caption…",
    cn: "搜索标题、主办方、场馆、说明…",
  },
  searchFields: ["title", "subtitle", "host", "venue", "caption", "year", "type", "date_time"],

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
    { href: "/manager/event/reorder", label: { en: "Reorder", cn: "拖拽排序" } },
  ],

  emptyMessage: { en: "No events yet.", cn: "暂无活动。" },
  accordionOver: 10,
};
