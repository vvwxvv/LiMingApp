import { L } from "@/components/labels/common_labels";
import { createComprehensiveArtworkExport } from "@/modules/manager/utils/artworkExportUtils";

// artworkConfig.js — fully matches Prisma Artwork model

// ============================================================
// LABELS CONFIGURATION
// ============================================================
const artworkLabels = {
  page: {
    title: L.artworks,
    subtitle: L.artwork_management,
    description: L.manage_artwork_collection,
  },

  fields: {
    cover_img_url: L.cover_image,
    related_exhibition: L.related_gallery_exhibition, // 新增
    artist: L.artist,
    title: L.title,
    type: L.type,
    medium: L.medium,
    year: L.year,
    size: L.size,
    series: L.series,
    caption: L.caption,
    duration: L.duration,
    credits: L.credits_ack,
    special_thanks: L.special_thanks_thanks,
    introduction: L.introduction,
    video_url: L.video_url,
    web_url: L.web_url,
    work_value: L.value,
    sold: L.sold_status,
    order: L.order_sort,
    'order.artist_page_order': L.artist_page_order,
    'order.exhibition_page_order': L.exhibition_page_order,
    'order.art_fair_page_order': L.art_fair_page_order,
    mark: L.mark,
    tag: L.tag,
    language: L.language,
  },

  UI_TEXT: {
    artworkManagement: L.artwork_management,
    create: L.create_new_artwork,
    edit: L.edit,
    delete: L.delete,
    save: L.save,
    cancel: L.cancel,
    confirmDelete: L.confirm_delete,
    noData: L.no_artworks_available,
  },
};

// ============================================================
// MAIN CONFIGURATION
// ============================================================
export const artworkConfig = {
  itemUrl: "artwork",
  schemaName: "Artwork",

  api: {
    endpoints: {
      base: '/api/artwork',
      create: '/api/artwork',
      update: (id) => `/api/artwork/${id}`,
      delete: (id) => `/api/artwork/${id}`,
      list: '/api/artwork',
      detail: (id) => `/api/artwork/${id}`,
      upload: '/api/upload',
      bulk: '/api/artwork/bulk',
      reorder: '/api/artwork/reorder',
    },
    methods: {
      create: 'POST', update: 'PUT', delete: 'DELETE',
      list: 'GET', detail: 'GET', upload: 'POST',
      bulk: 'POST', reorder: 'PUT',
    },
    headers: { 'Content-Type': 'application/json' },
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
      defaultSortOrder: 1,
      defaultSortField: 'order.artist_page_order',
      collectionName: 'Artwork',
    },
  },

  page: {
    title: artworkLabels.page.title,
    subtitle: artworkLabels.page.subtitle,
    description: artworkLabels.page.description,
  },

  fields: {
    imagesField: ['cover_img_url'],
    urlField: ['cover_img_url', 'video_url', 'web_url'],
    arrayFields: ['introduction', 'related_exhibition'],               // 添加 related_exhibition
    requiredFields: [],
    searchableFields: ['title', 'artist', 'caption', 'type', 'medium', 'series','tag'],
    sortableFields: ['order.artist_page_order', 'year', 'title', 'artist'],
    filterableFields: ['type', 'medium', 'series', 'mark','tag', 'language'],
    mainFields: ['title', 'artist', 'year', 'type'],
    expandedFields: ['caption', 'introduction', 'credits', 'size', 'medium'],
    dataField: [
      'cover_img_url', 'related_exhibition',  // 新增
      'artist', 'title', 'type', 'medium', 'year',
      'size', 'series', 'caption', 'duration', 'credits', 'special_thanks',
      'introduction', 'video_url', 'web_url', 'work_value', 'sold',
      'order', 'mark', 'tag','language',
    ],
    fieldShowOrder: [
      'cover_img_url', 'related_exhibition',  // 新增，位置可根据需要调整
      'title', 'artist', 'type', 'medium', 'year',
      'size', 'series', 'caption', 'duration', 'credits', 'special_thanks',
      'introduction', 'video_url', 'web_url', 'work_value', 'sold',
      'order', 'mark', 'tag','language',
    ],
    validFields: [
      'id',                  // 仅保留 Prisma 字段名，移除 _id
      'cover_img_url',
      'related_exhibition',  // 新增
      'artist', 'title', 'type', 'medium', 'year',
      'size', 'series', 'caption', 'duration', 'credits',
      'special_thanks', 'introduction', 'video_url', 'web_url',
      'work_value', 'sold', 'order', 'mark','tag','language', 'updatedAt',
    ],
  },

  components: {},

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
      uploadPath: '/uploads/artworks/',
    },
    validation: {
      maxDescriptionLength: 2000,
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
  sortOptions: {},
  display: {},
  labels: artworkLabels,
  typeOptions: [],
  languageOptions: [
    { value: 'CN', label_en: 'Chinese', label_cn: '中文' },
    { value: 'EN', label_en: 'English', label_cn: '英文' },
  ],
};

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
// ============================================================
// MANAGER LIST CONFIG (merged from collections/<name>ManagerConfig)
// ============================================================
// ===========================================================================
// WHAT   Artwork — manager list config (List only)
// USED   /manager/artwork  ->  <ManagerCollectionLayout config={artworkManagerConfig} />
// LOGIC  The shared layout reads fields, then filters, grouping, rows/cards.
//        Nothing else imports this file. The edit form keeps its own config
//        at src/config/artworkConfig.jsx (as every other collection does).
// ===========================================================================

export const artworkManagerConfig = {
  ui: { layout: "collection" },
  key: "artwork",
  api: "/api/artwork",
  title: { en: "Artwork", cn: "作品" },
  accentColor: "#C2452D",

  createHref: "/manager/artwork/create",
  batchEditHref: "/manager/artwork/batch_edit",
  excelEditHref: "/manager/artwork/excel",
  editHref: (id) => "/manager/artwork/" + id + "/edit",
  exportFn: (rows, isCn) => createComprehensiveArtworkExport(rows, isCn),

  // Records without a language tag show in both languages; a tagged record
  // only shows in its own language.
  languageField: "language",
  languageMode: "lenient",

  primaryField: "title",
  orderKey: "order.artist_page_order",
  metaFields: ["artist", "type", "year"],
  bodyField: "caption",
  coverField: "cover_img_url",
  captionFields: ["artist", "type", "year"],

  // Card (grid) view — matches the artwork collection UI.
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    cardWidth: 340,
    titleField: "title",
    imageField: "cover_img_url",
    videoField: "video_url",
    fields: [
      { key: "artist", label: { en: "Artist", cn: "艺术家" } },
      { key: "type", label: { en: "Type", cn: "类型" } },
      { key: "year", label: { en: "Year", cn: "年份" } },
    ],
    cardProps: {
      aspectRatio: "4 / 3",
      summaryFieldCount: 3,
      orderKey: "artist_page_order",
    },
  },

  links: [
    { field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true },
    { field: "video_url", label: { en: "Video", cn: "视频" } },
  ],
  related: [
    { field: "related_exhibition", label: { en: "Exhibitions", cn: "展览" }, max: 3 },
  ],

  searchPlaceholder: {
    en: "Search title, artist, medium, series…",
    cn: "搜索标题、艺术家、媒介、系列…",
  },
  searchFields: [
    "title", "artist", "type", "year", "medium", "series",
    "caption", "tag", "venue", "country",
  ],

  filters: [
    { field: "artist", allLabel: { en: "Artist: All", cn: "艺术家：全部" }, ariaLabel: { en: "Filter by artist", cn: "按艺术家筛选" }, width: 110 },
    { field: "type", allLabel: { en: "Type: All", cn: "类型：全部" }, ariaLabel: { en: "Filter by type", cn: "按类型筛选" }, width: 90 },
    { field: "medium", allLabel: { en: "Medium: All", cn: "媒介：全部" }, ariaLabel: { en: "Filter by medium", cn: "按媒介筛选" }, width: 100 },
    { field: "series", allLabel: { en: "Series: All", cn: "系列：全部" }, ariaLabel: { en: "Filter by series", cn: "按系列筛选" }, width: 100 },
    { field: "year", allLabel: { en: "Year: All", cn: "年份：全部" }, ariaLabel: { en: "Filter by year", cn: "按年份筛选" }, width: 60, sort: "numericDesc" },
    { field: "sold", allLabel: { en: "Sold: All", cn: "已售：全部" }, ariaLabel: { en: "Filter by sold", cn: "按已售筛选" }, width: 70 },
    { field: "tag", allLabel: { en: "Tag: All", cn: "标签：全部" }, ariaLabel: { en: "Filter by tag", cn: "按标签筛选" }, width: 90 },
  ],

  groupBy: {
    default: "year",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      { value: "year", label: { en: "Year", cn: "年份" } },
      { value: "letter", label: { en: "A–Z", cn: "字母 A–Z" } },
      { value: "type", label: { en: "Type", cn: "类型" } },
    ],
  },

  extraLinks: [
    { href: "/manager/artwork/order", label: { en: "Order page", cn: "排序页" } },
    { href: "/manager/artwork/reorder", label: { en: "Reorder", cn: "拖动排序" } },
  ],

  emptyMessage: { en: "No artworks yet.", cn: "暂无作品。" },
  accordionOver: 10,
  accordionShowHeading: true,
};
