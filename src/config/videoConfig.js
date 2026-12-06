import { createComprehensiveVideoExport } from "@/modules/manager/utils/videoExportUtils";
import { getFieldGroupsWithLabels } from "@/modules/manager/utils/forms/formFieldsUtils";
import { getFormTypes } from "@/modules/manager/utils/forms/formOptionsUtils";
import { videoLabels, getVideoLabel, pageLabels, displayLabels, fieldGroupLabels } from "@/components/labels/video_labels";
import VideoEditForm from "@/modules/manager/components/forms/VideoEditForm";
import VideoForm from "@/modules/manager/components/forms/VideoForm";
import { F } from "@/components/labels/common_labels";
import { getMarkValue } from "@/utils/mediaMarks";

const VIDEO_FIELDS = ["type", "mark", "order"];

/* ---------- edit form config ---------- */
// Get video types from formTypesData
const videoTypes = getFormTypes('video');

// Field groupings
const getFieldGroupsVideo = (isCn = false) => {
  const fieldGroups = {
    BASIC: {
      title: fieldGroupLabels.basic.title(isCn),
      fields: [
        { key: "video_url" },
        { key: "tag_en" },
        { key: "tag_cn" },
        { key: "type" },
        { key: "order" },
      ]
    },
    ADDITIONAL: {
      title: fieldGroupLabels.additional.title(isCn),
      fields: [
        { key: "caption_en" },
        { key: "caption_cn" },
        { key: "mark" },
        { key: "tag_source" },
      ]
    }
  };
  
  return getFieldGroupsWithLabels('video', fieldGroups, isCn);
};

// Video-specific constants
const FALLBACK_VIDEO_THUMBNAIL = "/video-placeholder.png";

export const videoConfig = {
  // Schema identifier
  itemUrl: "video",
  schemaName: "Video",

  // API Configuration
  api: {
    endpoints: {
      base: '/api/video',
      create: '/api/video',
      update: (id) => `/api/video/${id}`,
      delete: (id) => `/api/video/${id}`,
      list: '/api/video',
      detail: (id) => `/api/video/${id}`,
      upload: '/api/upload',
      bulk: '/api/video/bulk',
      reorder: '/api/video/reorder',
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
    // Language parameter for API calls
    languageParam: 'language',
    // Data limit for list requests
    defaultLimit: 10000,
    // API route configuration constants
    config: {
      enableSoftDelete: false,
      enablePagination: false,
      enableSearch: true,
      enableSorting: true,
      defaultPageSize: 10000,
      maxPageSize: 10000,
      defaultSortOrder: -1,
      defaultSortField: 'order',
      collectionName: 'Video'
    }
  },

  // Page Configuration
  page: {
    ...pageLabels,
  },

  // Field Configuration
  fields: {
    // Fields that can be searched through
    searchableFields: ['tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 'mark', 'tag_source'],
    
    // Fields that can be sorted
    sortableFields: ['order', 'type', 'tag_en', 'tag_cn', 'updatedAt', 'mark'],
    
    // Fields for filtering
    filterableFields: ["type", "tag_en", "tag_cn", "mark"],
    
    // Main fields for card display
    mainFields: ["type", "mark", "order"],
    
    // Extended fields for detailed view
    expandedFields: ["caption_en", "caption_cn", "tag_source"],
    
    // Image fields for upload and display (videos use thumbnail_url)
    imagesField: ["thumbnail_url"],
    
    // URL fields for link rendering
    urlField: ["video_url"],
    
    // Required fields for validation (all fields are optional per Prisma schema)
    requiredFields: [],
    
    // All data fields available (matching Prisma schema)
    dataField: [
      'id', '_id',
      'video_url', 'tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 
      'mark', 'tag_source', 'order', 'updatedAt'
    ],
    
    // Display order for fields
    fieldShowOrder: [
      'video_url', 'tag_en', 'tag_cn', 'type', 'order', 
      'caption_en', 'caption_cn', 'mark', 'tag_source', 'updatedAt'
    ],
    
    // Array fields for special handling
    arrayFields: [],
    
    // Valid fields for API operations
    validFields: [
      '_id', 'id',
      'video_url', 'tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 
      'mark', 'tag_source', 'order', 'updatedAt'
    ],
  },

  // Component Configuration
  components: {
    createFormComponent: VideoForm,
    editFormComponent: VideoEditForm,
  },

  // Settings Configuration
  settings: {
    // Language filtering (videos don't have language field but use tag_en/tag_cn)
    useLanguage: false,
    languageField: null,
    
    // Pagination settings
    pagination: {
      defaultPageSize: 20,
      pageSizeOptions: [10, 20, 50, 100],
    },
    
    // Upload settings
    upload: {
      maxFileSize: 500 * 1024 * 1024, // 500MB for videos
      acceptedFormats: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
      uploadPath: '/uploads/videos/',
    },
    
    // Validation settings
    validation: {
      maxCaptionLength: 500,
      maxMarkLength: 100,
      orderRange: { min: 1, max: 999 },
      urlPattern: /^https?:\/\/.+/,
    },
    
    // Display settings
    display: {
      cardImageAspectRatio: 'aspect-video',
      defaultImagePlaceholder: FALLBACK_VIDEO_THUMBNAIL,
      showFieldLabels: true,
      showExpandArrow: true,
      showDetailButton: true,
    },
  },

  // Labels Configuration - Imported from video_labels.js
  languageOptions: [],
  statusOptions: [],
  labels: videoLabels,

  // Enhanced Type Options
  typeOptions: videoTypes,

  // Display Configuration
  display: {
    ...displayLabels,
    columnSpacing: 20,
    imageClassName: 'aspect-video',
    minImageHeight: 180,
    imagePlaceholderColor: 'var(--surface-1)',
    imageErrorColor: 'var(--surface-1)',
    showExpandArrow: true,
    showDetailButton: true,
    showFieldLabels: false,
  },

  // Sort Configuration
  sortOptions: {
    tag: {
      label_en: F.sort_by_tag.en,
      label_cn: F.sort_by_tag.cn,
      compareFn: (a, b) => {
        const tagA = a.tag || a.tag_en || '';
        const tagB = b.tag || b.tag_en || '';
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
        const orderA = parseInt(a.order) || 0;
        const orderB = parseInt(b.order) || 0;
        return orderA - orderB;
      },
      defaultOrder: 'asc'
    },
    mark: {
      label_en: F.sort_by_mark.en,
      label_cn: F.sort_by_mark.cn,
      compareFn: (a, b) => getMarkValue(a).localeCompare(getMarkValue(b)),
      defaultOrder: 'asc'
    },
    updatedAt: {
      label_en: F.sort_by_updated_date.en,
      label_cn: F.sort_by_updated_date.cn,
      compareFn: (a, b) => {
        const dateA = new Date(a.updatedAt || 0);
        const dateB = new Date(b.updatedAt || 0);
        return dateA - dateB;
      },
      defaultOrder: 'desc'
    }
  },

  // Filter Configuration (enhanced from original)
  filters: {
    // Function to generate filter configurations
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
          field: 'tagFilter',
          dataSource: 'tag',
          label: getLabel('tag'),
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
          type: 'search',
          field: 'searchTerm',
          searchFields: ['tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 'mark', 'tag_source'],
          label: getLabel('search'),
          placeholder: getLabel('search_placeholder'),
          style: { minWidth: 200 }
        }
      ];
    },
    
    // Default filter values
    defaultValues: {
      typeFilter: '',
      tagFilter: '',
      markFilter: '',
      searchTerm: ''
    },

    // Filter validation rules
    validation: {
      searchTerm: {
        minLength: 0,
        maxLength: 100
      }
    }
  },

  // Helper function to get labels
  getLabel: function(key, language = 'en') {
    return getVideoLabel(key, language);
  },

  // Helper function to get filter configurations
  getFilterConfigs: function(getLabel) {
    return this.filters.getFilterConfigs(getLabel);
  },

  // Attach to config for unified access
  getFieldGroups: getFieldGroupsVideo,
};

// Configuration validation helper
// Get type option helper - use either the imported one or the new implementation
// Enhanced API helpers for video
// Enhanced field details for consistent usage across components
// Utility functions for video handling
// Helper to match a video's URL by a subject's title or provided title
// Export videoTypes for other components that might need it

// Export default videoConfig

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
export const videoManagerConfig = {
  ui: { layout: "collection" },
  key: "video",
  api: "/api/video",
  title: { en: "Video", cn: "视频" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#6B4C9A",

  createHref: "/manager/video/create",
  batchEditHref: "/manager/video/batch_edit",
  editHref: (id) => `/manager/video/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveVideoExport(rows, isCn),

  languageField: null,

  itemNoun: { en: "video", cn: "个视频" },

  primaryField: { en: "tag_en", cn: "tag_cn" },
  subtitleField: { en: "caption_en", cn: "caption_cn" },
  metaFields: ["type", "tag_source"],
  coverField: null,
  captionFields: ["type", "tag_source"],
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [
      { key: "type", label: { en: "Type", cn: "类型" } },
      { key: "tag_source", label: { en: "Source", cn: "来源" } },
    ],
  },
  links: [{ field: "video_url", label: { en: "Video", cn: "视频" }, showHost: true }],

  searchPlaceholder: {
    en: "Search tag, caption, type…",
    cn: "搜索标签、说明、类型…",
  },
  searchFields: ["tag_en", "tag_cn", "caption_en", "caption_cn", "type", "tag_source"],

  filters: [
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
    default: "letter",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      {
        value: "letter",
        kind: "letter",
        // Letter = first letter of the tag, not of the localized caption.
        field: { en: "tag_en", cn: "tag_cn" },
        label: { en: "A–Z", cn: "字母 A–Z" },
      },
      { value: "type", field: "type", format: "type", label: { en: "Type", cn: "类型" } },
      { value: "tag_source", field: "tag_source", label: { en: "Source", cn: "来源" } },
    ],
  },

  sortRows: (a, b) => {
    const ao = Number(a?.order);
    const bo = Number(b?.order);
    const aHas = Number.isFinite(ao) && String(a?.order ?? "").trim() !== "";
    const bHas = Number.isFinite(bo) && String(b?.order ?? "").trim() !== "";
    if (aHas && bHas && ao !== bo) return ao - bo;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return String(a?.tag_en || "").localeCompare(String(b?.tag_en || ""));
  },

  cardView: {
    defaultMode: "grid",
    cardWidth: 340,
    fields: VIDEO_FIELDS,
    titleField: { en: "tag_en", cn: "tag_cn" },
    imageField: null,
    videoField: "video_url",
    deleteFields: ["tag_en", "type", "tag_source"],
    cardProps: {
      summaryFieldCount: 3,
    },
  },

  emptyMessage: { en: "No videos yet.", cn: "暂无视频。" },
  accordionOver: 10,
};
