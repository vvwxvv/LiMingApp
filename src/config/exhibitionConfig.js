import { L } from "@/components/labels/common_labels";
import { createComprehensiveExhibitionExport } from "@/modules/manager/utils/exhibitionExportUtils";

// Card view presets (were referenced but never defined → lint no-undef).
const EXHIBITION_FIELDS = ["title", "type", "year", "venue"];
const FIXED_SIZE_PRESET = { useOriginalSize: false, objectFit: "cover", maxHeight: 800, minHeight: 0, customHeight: null, customWidth: null };

/* ---------- edit form config ---------- */
// exhibitionConfig.js — matches updated Prisma Exhibition model (related_artwork = JSON 对象数组)

// ============================================================
// LABELS CONFIGURATION
// ============================================================
const exhibitionLabels = {
  page: {
    title: L.exhibitions,
    subtitle: L.exhibition_management,
    description: L.manage_exhibition_collection,
  },

  fields: {
    cover_img_url:          L.cover_image,
    title:                  L.title,
    subtitle:               L.subtitle,
    type:                   L.type,
    date_start:             L.start_date,
    date_end:               L.end_date,
    opening_date:           L.opening_date,
    year:                   L.year,
    venue:                  L.venue,
    location:               L.location,
    curator:                L.curator,
    organiser:              L.organiser,
    participating_artists:  L.participating_artists,
    caption:                L.caption,
    description:            L.description,
    introduction:           L.introduction,
    press_release:          L.press_release,
    related_artwork:        L.related_artworks,
    related_artist: L.related_gallery_artists,
    video_url:              L.video_url,
    web_url:                L.web_url,
    order:                  L.order_sort,
    mark:                   L.mark,
    language:               L.language,
    status:                 L.status,
  },

  UI_TEXT: {
    exhibitionManagement: L.exhibition_management,
    create:   L.create_new_exhibition,
    edit:     L.edit,
    delete:   L.delete,
    save:     L.save,
    cancel:   L.cancel,
    confirmDelete: L.confirm_delete,
    noData:   L.no_exhibitions_available,
  },
};

// ============================================================
// MAIN CONFIGURATION
// ============================================================

export const exhibitionConfig = {
  itemUrl: "exhibition",
  schemaName: "Exhibition",

  api: {
    endpoints: {
      base: '/api/exhibition',
      create: '/api/exhibition',
      update: (id) => `/api/exhibition/${id}`,
      delete: (id) => `/api/exhibition/${id}`,
      list: '/api/exhibition',
      detail: (id) => `/api/exhibition/${id}`,
      upload: '/api/upload',
      bulk: '/api/exhibition/bulk',
      reorder: '/api/exhibition/reorder',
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
      defaultSortField: 'order',
      collectionName: 'Exhibition',
    },
  },

  page: {
    title: exhibitionLabels.page.title,
    subtitle: exhibitionLabels.page.subtitle,
    description: exhibitionLabels.page.description,
  },

  fields: {
    imagesField: ['cover_img_url'],
    urlField: ['cover_img_url', 'video_url', 'web_url'],
    // 普通字符串数组字段。related_artwork 不在此列 —— 它是 JSON 对象数组，
    // 由 API config 的 before hooks inline 清洗，不走通用字符串数组处理。
    arrayFields: ['introduction', 'press_release', 'related_artist'],
    requiredFields: [],
    // related_artwork 移除 —— 对象数组无法作为字符串搜索。
    searchableFields: [
      'title', 'subtitle', 'venue', 'curator', 'organiser',
      'participating_artists', 'caption', 'description',
      'related_artist'
    ],
    sortableFields: ['order', 'year', 'date_start', 'title'],
    filterableFields: ['type', 'status', 'mark', 'language'],
    mainFields: ['title', 'type', 'year', 'venue'],
    expandedFields: [
      'caption', 'description', 'introduction', 'press_release',
      'participating_artists', 'curator', 'organiser',
      'related_artwork', 'related_artist'
    ],
    // 所有数据字段（包含全部 Prisma 字段）
    dataField: [
      'cover_img_url', 'title', 'subtitle', 'type', 'date_start', 'date_end',
      'opening_date', 'year', 'venue', 'location', 'curator', 'organiser',
      'participating_artists', 'caption', 'description', 'introduction',
      'press_release', 'related_artwork', 'related_artist',
      'video_url', 'web_url', 'order', 'mark', 'language', 'status',
    ],
    fieldShowOrder: [
      'cover_img_url', 'title', 'subtitle', 'type', 'date_start', 'date_end',
      'opening_date', 'year', 'venue', 'location', 'curator', 'organiser',
      'participating_artists', 'caption', 'description', 'introduction',
      'press_release', 'related_artwork', 'related_artist',
      'video_url', 'web_url', 'order', 'mark', 'language', 'status',
    ],
    validFields: [
      '_id', 'id', 'cover_img_url', 'title', 'subtitle', 'type', 'date_start',
      'date_end', 'opening_date', 'year', 'venue', 'location', 'curator',
      'organiser', 'participating_artists', 'caption', 'description',
      'introduction', 'press_release', 'related_artwork',
      'related_artist', 'video_url', 'web_url', 'order',
      'mark', 'language', 'status', 'updatedAt',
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
      uploadPath: '/uploads/exhibitions/',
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
  sortOptions: {},
  display: {},
  labels: exhibitionLabels,

  // 展览类型选项（可根据实际业务扩展）
  typeOptions: [
    { value: 'solo', label_en: 'Solo Exhibition', label_cn: '个展' },
    { value: 'group', label_en: 'Group Exhibition', label_cn: '群展' },
    { value: 'biennale', label_en: 'Biennale', label_cn: '双年展' },
    { value: 'retrospective', label_en: 'Retrospective', label_cn: '回顾展' },
    { value: 'thematic', label_en: 'Thematic Exhibition', label_cn: '主题展' },
    { value: 'online', label_en: 'Online Exhibition', label_cn: '线上展览' },
  ],

  languageOptions: [
    { value: 'CN', label_en: 'Chinese', label_cn: '中文' },
    { value: 'EN', label_en: 'English', label_cn: '英文' },
  ],

  statusOptions: [
    { value: 'upcoming', label_en: 'Upcoming', label_cn: '即将展出' },
    { value: 'ongoing',  label_en: 'Ongoing',  label_cn: '正在展出' },
    { value: 'past',     label_en: 'Past',     label_cn: '已结束' },
    { value: 'draft',    label_en: 'Draft',    label_cn: '草稿' },
  ],
};

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
export const exhibitionManagerConfig = {
  ui: { layout: "collection" },
  key: "exhibition",
  api: "/api/exhibition",
  title: { en: "Exhibition", cn: "展览" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#2F6F5E",

  createHref: "/manager/exhibition/create",
  batchEditHref: "/manager/exhibition/batch_edit",
  editHref: (id) => `/manager/exhibition/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveExhibitionExport(rows, isCn),

  languageField: "language",
  languageMode: "lenient",
  itemNoun: { en: "exhibition", cn: "个展览" },

  primaryField: "title",
  metaFields: ["type", "year", "venue"],
  bodyField: "caption",
  coverField: "cover_img_url",
  captionFields: ["type", "year", "venue"],
  links: [
    { field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true },
    { field: "video_url", label: { en: "Video", cn: "视频" } },
  ],
  related: [
    {
      field: "related_artwork",
      label: { en: "Artworks", cn: "作品" },
      max: 3,
    },
    {
      field: "related_artist",
      label: { en: "Artists", cn: "艺术家" },
      max: 3,
    },
  ],

  searchPlaceholder: {
    en: "Search title, venue, curator, year…",
    cn: "搜索标题、场地、策展人、年份…",
  },
  searchFields: [
    "title",
    "subtitle",
    "type",
    "year",
    "venue",
    "location",
    "curator",
    "organiser",
    "caption",
    "status",
  ],

  filters: [
    {
      field: "type",
      allLabel: { en: "Type: All", cn: "类型：全部" },
      ariaLabel: { en: "Filter by type", cn: "按类型筛选" },
      width: 90,
    },
    {
      field: "year",
      allLabel: { en: "Year: All", cn: "年份：全部" },
      ariaLabel: { en: "Filter by year", cn: "按年份筛选" },
      width: 60,
      sort: "numericDesc",
    },
  ],

  groupBy: {
    default: "year",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      { value: "year", field: "year", sort: "numericDesc", label: { en: "Year", cn: "年份" } },
      { value: "letter", kind: "letter", field: "title", label: { en: "A–Z", cn: "字母 A–Z" } },
      { value: "type", field: "type", format: "type", label: { en: "Type", cn: "类型" } },
      { value: "venue", field: "venue", label: { en: "Venue", cn: "场地" } },
    ],
  },

  sortRows: (a, b) => {
    const ay = Number(a?.year) || 0;
    const by = Number(b?.year) || 0;
    if (ay !== by) return by - ay;
    const ad = String(a?.date_start || "");
    const bd = String(b?.date_start || "");
    if (ad !== bd) return bd.localeCompare(ad);
    return String(a?.title || "").localeCompare(String(b?.title || ""));
  },

  cardView: {
    defaultMode: "grid",
    cardWidth: 340,
    fields: EXHIBITION_FIELDS,
    titleField: "title",
    imageField: "cover_img_url",
    videoField: "video_url",
    deleteFields: ["title", "type", "year", "venue", "status"],
    cardProps: {
      ...FIXED_SIZE_PRESET,
      aspectRatio: "4 / 3",
      summaryFieldCount: 3,
    },
  },

  extraLinks: [
    { href: "/manager/exhibition/reorder", label: { en: "Reorder", cn: "排序" } },
  ],

  emptyMessage: { en: "No exhibitions yet.", cn: "暂无展览。" },
  accordionOver: 10,
};
