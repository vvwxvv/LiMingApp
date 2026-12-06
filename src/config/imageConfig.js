import { L, F } from "@/components/labels/common_labels";
import ImageEditForm from "@/modules/manager/components/forms/ImageEditForm";
import ImageForm from "@/modules/manager/components/forms/ImageForm";
import { getFieldGroupsWithLabels } from "@/modules/manager/utils/forms/formFieldsUtils";
import { ORDER_KEY_LABELS } from "@/utils/mediaOrder";
import { createComprehensiveImageExport } from "@/modules/manager/utils/imageExportUtils";

// imageConfig.js


// ============================================================
// LABELS CONFIGURATION
// ============================================================
const imageLabels = {
  // Page labels
  page: {
    title: L.images,
    subtitle: L.image_management,
    description: L.manage_image_gallery,
  },

  // Field labels
  fields: {
    img_url: L.image_url,
    tag_en: L.tag_english,
    tag_cn: L.tag_chinese,
    tag: L.tag,
    type: L.type,
    caption_en: L.caption_english,
    caption_cn: L.caption_chinese,
    caption: L.caption,
    mark: L.mark,
    tag_source: L.tag_source,
    order: L.order_sort,
    'order.artist_page_order': L.artist_page_order_legacy,
    'order.exhibition_page_order': ORDER_KEY_LABELS.exhibition_page_order,
    'order.art_fair_page_order': ORDER_KEY_LABELS.art_fair_page_order,
    'order.rolling_img_order': ORDER_KEY_LABELS.rolling_img_order,
    'order.artist_detail_rolling_img_order': ORDER_KEY_LABELS.artist_detail_rolling_img_order,
  },

  // UI Text
  UI_TEXT: {
    imageManagement: L.image_management,
    create: L.create_new_image,
    edit: L.edit,
    delete: L.delete,
    save: L.save,
    cancel: L.cancel,
    confirmDelete: L.confirm_delete,
    confirmDeleteImage: L.are_you_sure_you_want_to_delete_this_image,
    exportSuccess: L.export_successful,
    exportError: L.export_failed_2,
    loadingError: L.loading_failed,
    systemError: L.system_error_2,
    tryAgain: L.try_again,
    noData: L.no_images_available,
    noMatchingImages: L.no_matching_images_found,
    noSliderImages: L.no_slider_images_available,
    itemName: L.image,
    search: L.search,
    search_placeholder: L.search_images,
  },

  // Control Panel labels
  controlPanel: {
    toggleSliderOnly: L.slider_only,
    toggleSliderOnlyTooltip: L.show_only_slider_images,
    sortByTag: L.sort_by_tag,
    sortByTagTooltip: L.sort_images_by_tag,
    sortByType: L.sort_by_type,
    sortByTypeTooltip: L.sort_images_by_type,
  },

  // Display labels
  display: {
    emptyMessage: (isCn) => isCn ? '暂无图片' : 'No images available',
    noMatchMessage: (isCn) => isCn ? '未找到匹配的图片' : 'No matching images found',
    detailButtonText: (isCn) => isCn ? '查看详情' : 'View Details',
  },
};

// Helper function to get labels
const getImageLabel = (key, language = 'en') => {
  // Check field labels first
  if (imageLabels.fields[key]) {
    return imageLabels.fields[key][language] || imageLabels.fields[key]['en'];
  }
  
  // Check UI_TEXT
  if (imageLabels.UI_TEXT[key]) {
    return imageLabels.UI_TEXT[key][language] || imageLabels.UI_TEXT[key]['en'];
  }
  
  // Check control panel
  if (imageLabels.controlPanel[key]) {
    return imageLabels.controlPanel[key][language] || imageLabels.controlPanel[key]['en'];
  }
  
  // Check page labels
  if (imageLabels.page[key]) {
    return imageLabels.page[key][language] || imageLabels.page[key]['en'];
  }
  
  // Return key as fallback
  return key;
};

// ============================================================
// FIELD GROUPS CONFIGURATION
// ============================================================
const getFieldGroupsImage = (isCn = false) => {
  const fieldGroups = {
    BASIC: {
      title: isCn ? '基本信息' : 'Basic Information',
      fields: [
        { key: "img_url" },
        { key: "tag_en" },
        { key: "tag_cn" },
        { key: "type" },
        { key: "order.artist_page_order" },
        { key: "order.exhibition_page_order" },
        { key: "order.art_fair_page_order" },
        { key: "order.rolling_img_order" },
        { key: "order.artist_detail_rolling_img_order" },
      ]
    },
    ADDITIONAL: {
      title: isCn ? '附加信息' : 'Additional Information',
      fields: [
        { key: "caption_en" },
        { key: "caption_cn" },
        { key: "mark" },
        { key: "tag_source" }
      ]
    }
  };
  
  return getFieldGroupsWithLabels('image', fieldGroups, isCn);
};

// ============================================================
// TYPE OPTIONS
// ============================================================
const imageTypes = [
  { value: 'Gallery', label_en: 'Gallery', label_cn: '图库' },
  { value: 'Slider', label_en: 'Slider', label_cn: '轮播' },
  { value: 'Cover', label_en: 'Cover', label_cn: '封面' },
  { value: 'Thumbnail', label_en: 'Thumbnail', label_cn: '缩略图' },
  { value: 'Other', label_en: 'Other', label_cn: '其他' },
];

// ============================================================
// MAIN CONFIGURATION
// ============================================================
export const imageConfig = {
  // Schema identifier
  itemUrl: "image",
  schemaName: "Image",

      // Related collections whose lists feed the image's tag-source picker.
  tagSourceDataSources: {
    artwork:    { list: "/api/artwork?fields=title,year,language" },
    event:      { list: "/api/event?fields=title,year,language" },
    exhibition: { list: "/api/exhibition?fields=title,year,language" },
  },

  // API Configuration
  api: {
    endpoints: {
      base: '/api/image',
      create: '/api/image',
      update: (id) => `/api/image/${id}`,
      delete: (id) => `/api/image/${id}`,
      list: '/api/image',
      detail: (id) => `/api/image/${id}`,
      upload: '/api/upload',
      bulk: '/api/image/bulk',
      reorder: '/api/image/reorder'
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
      defaultSortOrder: 1,
      defaultSortField: 'order.rolling_img_order',
      collectionName: 'Image'
    }
  },

  // Page Configuration
  page: {
    title: imageLabels.page.title,
    subtitle: imageLabels.page.subtitle,
    description: imageLabels.page.description,
  },

  // Field Configuration
  fields: {
    searchableFields: ['tag_en', 'tag_cn', 'caption_en', 'caption_cn', 'type'],
    sortableFields: ['order.artist_page_order', 'order.exhibition_page_order', 'order.art_fair_page_order', 'order.rolling_img_order', 'order.artist_detail_rolling_img_order', 'type', 'tag_en', 'tag_cn'],
    filterableFields: ['type', 'mark', 'tag_source'],
    mainFields: ['type', 'order.artist_page_order', 'mark'],
    expandedFields: ['caption_en', 'caption_cn', 'tag_source'],
    imagesField: ['img_url'],
    urlField: ['img_url'],
    requiredFields: [],
    dataField: [
      'id', 'img_url', 'tag_en', 'tag_cn', 'type', 
      'caption_en', 'caption_cn', 'mark', 'tag_source',
      'order.artist_page_order', 'order.exhibition_page_order', 'order.art_fair_page_order', 'order.rolling_img_order',
      'order.artist_detail_rolling_img_order'
    ],
    fieldShowOrder: [
      'img_url', 'tag_en', 'tag_cn', 'type', 'caption_en', 
      'caption_cn', 'mark', 'tag_source',
      'order.artist_page_order', 'order.exhibition_page_order', 'order.art_fair_page_order', 'order.rolling_img_order',
      'order.artist_detail_rolling_img_order'
    ],
    arrayFields: [],
    validFields: [
      '_id', 'img_url', 'tag_en', 'tag_cn', 'type', 
      'caption_en', 'caption_cn', 'mark', 'tag_source', 
      'order'
    ],
  },

  // Component Configuration
  components: {
    createFormComponent: ImageForm,
    editFormComponent: ImageEditForm,
  },

  // Settings Configuration
  settings: {
    useLanguage: false, // Images don't use language field like other models
    pagination: {
      defaultPageSize: 20,
      pageSizeOptions: [10, 20, 50, 100],
    },
    upload: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      acceptedFormats: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      uploadPath: '/uploads/images/',
    },
    validation: {
      maxCaptionLength: 500,
      maxMarkLength: 100,
    },
    display: {
      cardImageAspectRatio: 'aspect-square',
      defaultImagePlaceholder: '/placeholder.png',
      showFieldLabels: true,
      showExpandArrow: true,
      showDetailButton: true,
    },
  },

  // Labels Configuration
  statusOptions: [],
  labels: imageLabels,

  // Type Options
  typeOptions: imageTypes,

  // Language Options (for bilingual fields)
  languageOptions: [
    { value: 'EN', label_en: 'English', label_cn: '英文' },
    { value: 'CN', label_en: 'Chinese', label_cn: '中文' },
  ],

  // Display Configuration
  display: {
    ...imageLabels.display,
    columnSpacing: 20,
    imageClassName: 'aspect-square',
    minImageHeight: 180,
    imagePlaceholderColor: 'var(--surface-1)',
    imageErrorColor: 'var(--surface-1)',
    showExpandArrow: true,
    showDetailButton: true,
    showFieldLabels: false,
  },

  // Sort Options
  sortOptions: {
    tag: {
      label_en: F.sort_by_tag.en,
      label_cn: F.sort_by_tag.cn,
      compareFn: (a, b, isCn) => {
        const tagA = isCn ? (a.tag_cn || '') : (a.tag_en || '');
        const tagB = isCn ? (b.tag_cn || '') : (b.tag_en || '');
        return tagA.localeCompare(tagB);
      },
      defaultOrder: 'asc'
    },
    type: {
      label_en: F.sort_by_type.en,
      label_cn: F.sort_by_type.cn,
      compareFn: (a, b) => (a.type || '').localeCompare(b.type || ''),
      defaultOrder: 'asc'
    },
    order: {
      label_en: F.sort_by_order.en,
      label_cn: F.sort_by_order.cn,
      compareFn: (a, b) => {
        const av = (a.order && typeof a.order === 'object' ? a.order.artist_page_order : a.order) ?? null;
        const bv = (b.order && typeof b.order === 'object' ? b.order.artist_page_order : b.order) ?? null;
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        return parseInt(av) - parseInt(bv);
      },
      defaultOrder: 'asc'
    }
  },

  // Filter Configuration
  filters: {
    getFilterConfigs: function(getLabel) {
      return [
        {
          type: 'select',
          field: 'typeFilter',
          dataSource: 'type',
          label: getLabel('type'),
          style: { minWidth: 120 }
        },
        {
          type: 'select',
          field: 'markFilter',
          dataSource: 'mark',
          label: getLabel('mark'),
          style: { minWidth: 120 }
        },
        {
          type: 'select',
          field: 'tagSourceFilter',
          dataSource: 'tag_source',
          label: getLabel('tag_source'),
          style: { minWidth: 120 }
        },
        {
          type: 'search',
          field: 'searchTerm',
          searchFields: ['tag_en', 'tag_cn', 'caption_en', 'caption_cn', 'type'],
          label: getLabel('search'),
          placeholder: getLabel('search_placeholder'),
          style: { minWidth: 200 }
        }
      ];
    },
    defaultValues: {
      typeFilter: '',
      markFilter: '',
      tagSourceFilter: '',
      searchTerm: ''
    },
    validation: {
      searchTerm: {
        minLength: 0,
        maxLength: 100
      }
    }
  },

  // Helper function to get labels
  getLabel: function(key, language = 'en') {
    return getImageLabel(key, language);
  },

  // Helper function to get filter configurations
  getFilterConfigs: function(getLabel) {
    return this.filters.getFilterConfigs(getLabel);
  },

  // Attach to config for unified access
  getFieldGroups: getFieldGroupsImage,
};

// ============================================================
// CONTROL PANEL CONFIGURATION
// ============================================================
// ============================================================
// API HELPERS
// ============================================================
// ============================================================
// UTILITY FUNCTIONS
// ============================================================
// Configuration validation helper
// Export default

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
// ============================================================
// MANAGER LIST CONFIG (merged from collections/<name>ManagerConfig)
// ============================================================
/**
 * ===========================================================================
 * WHAT   Image — manager list config
 * USED   /manager/image  ->  <ManagerCollectionLayout config={...} />  (Cards + List)
 * LOGIC  A page passes this object to the shared layout. The layout reads
 *        fields, then filters, grouping, rows/cards. Filters are derived from
 *        the filter list in this file (or a *_FILTER_FIELDS block). Nothing
 *        else imports this file.
 * EDIT   The *_FIELDS / *_FILTER_FIELDS / ROUTES blocks at the top, then the
 *        view options below.
 * ===========================================================================
 */
const FIXED_SIZE_PRESET = { useOriginalSize: false, objectFit: "cover", maxHeight: 800, minHeight: 0, customHeight: null, customWidth: null };

/**
 * Image — manager list config (Cards + editorial List).
 *
 * The page composes this config with runtime bits (the “Sync images” header
 * action) before passing it to the shared layout. Rolling-image ordering is
 * intentionally absent — not every deployment has a rolling image page.
 */
const IMAGE_FIELDS = [
  // Basic Info
  { key: 'img_url', label: 'Image URL / 图片链接' },
  { key: 'artist', label: 'Artist / 艺术家' },
  { key: 'tag_en', label: 'Tag (EN) / 标签 (英文)' },
  { key: 'tag_cn', label: 'Tag (CN) / 标签 (中文)' },
  { key: 'type', label: 'Type / 类型' },
  
  // Details
  { key: 'caption_en', label: 'Caption (EN) / 说明 (英文)' },
  { key: 'caption_cn', label: 'Caption (CN) / 说明 (中文)' },
  { key: 'tag_source', label: 'Tag Source / 标签来源' },
  
  // Metadata
  { key: 'updatedAt', label: 'Updated At / 更新时间' },
];

export const imageManagerConfig = {
  ui: { layout: "collection" },
  key: "image",
  api: "/api/image",
  title: { en: "Image", cn: "图片" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#3A5BA0",

  createHref: "/manager/image/create",
  batchEditHref: "/manager/image/batch_edit",
  linkCheckHref: "/manager/image/link-check",
  editHref: (id) => `/manager/image/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveImageExport(rows, isCn),

  // Images carry no language field.
  languageField: null,

  itemNoun: { en: "image", cn: "张" },

  primaryField: "tag_en",
  subtitleField: "caption_en",
  metaFields: ["type", "tag_source"],
  coverField: "img_url",
  captionFields: ["tag_en", "type"],

  searchPlaceholder: {
    en: "Search tag, caption, type…",
    cn: "搜索标签、说明、类型…",
  },
  searchFields: ["tag_en", "tag_cn", "caption_en", "caption_cn", "type", "tag_source"],

  filters: [
    {
      field: "tag_en",
      allLabel: { en: "Tag: All", cn: "标签：全部" },
      ariaLabel: { en: "Filter by tag", cn: "按标签筛选" },
      width: 120,
    },
    {
      field: "type",
      allLabel: { en: "Type: All", cn: "类型：全部" },
      ariaLabel: { en: "Filter by type", cn: "按类型筛选" },
      width: 90,
    },
    {
      field: "tag_source",
      allLabel: { en: "Source: All", cn: "来源：全部" },
      ariaLabel: { en: "Filter by source", cn: "按来源筛选" },
      width: 90,
    },
  ],

  groupBy: {
    // Group by type: tag_en is a full caption, so using it as the section
    // heading printed paragraph-long titles above the cards.
    default: "type",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      { value: "tag", field: "tag_en", label: { en: "Tag / Title", cn: "标签 / 标题" } },
      { value: "type", field: "type", format: "type", label: { en: "Type", cn: "类型" } },
      { value: "tag_source", field: "tag_source", label: { en: "Source", cn: "来源" } },
      {
        value: "letter",
        kind: "letter",
        field: "tag_en",
        label: { en: "A–Z", cn: "字母 A–Z" },
      },
    ],
  },

  sortRows: (a, b) =>
    String(a?.tag_en || "").localeCompare(String(b?.tag_en || ""), undefined, {
      sensitivity: "base",
    }),

  cardView: {
    defaultMode: "grid",
    cardWidth: 260,
    fields: IMAGE_FIELDS,
    titleField: "tag_en",
    imageField: "img_url",
    videoField: null,
    deleteFields: ["tag_en", "tag_cn", "type", "tag_source"],
    cardProps: {
      ...FIXED_SIZE_PRESET,
      aspectRatio: "1 / 1",
      summaryFieldCount: 2,
      // No rolling-image order in this app — never render an order badge.
      showOrder: false,
    },
  },

  // This app has no rolling-image page order; keep only the hover picker.
  extraLinks: [
    { href: "/manager/image/hover", label: { en: "Hover Image", cn: "悬停图" } },
    { href: "/manager/image/link-check", label: { en: "Link Check", cn: "链接体检" } },
  ],

  emptyMessage: { en: "No images yet.", cn: "暂无图片。" },
  accordionOver: 10,
};
