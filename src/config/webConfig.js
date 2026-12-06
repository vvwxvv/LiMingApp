import { formatWebDataForCSV } from "@/modules/manager/utils/webExportUtils";
import { getFieldGroupsWithLabels } from "@/modules/manager/utils/forms/formFieldsUtils";
import { webLabels, getWebLabel, pageLabels, displayLabels, fieldGroupLabels } from "@/components/labels/web_labels";
import WebEditForm from "@/modules/manager/components/forms/WebEditForm";
import WebForm from "@/modules/manager/components/forms/WebForm";
import { F } from "@/components/labels/common_labels";
import { getMarkValue } from "@/utils/mediaMarks";

/* ---------- edit form config ---------- */
// Field groupings
const getFieldGroupsWeb = (isCn = false) => {
  const fieldGroups = {
    BASIC: {
      title: fieldGroupLabels.basic.title(isCn),
      fields: [
        { key: "web_url" },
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
  
  return getFieldGroupsWithLabels('web', fieldGroups, isCn);
};

// Web-specific constants
const FALLBACK_WEB_THUMBNAIL = "/web-placeholder.png";

export const webConfig = {
  // Schema identifier
  itemUrl: "web",
  schemaName: "Web",

  // API Configuration
  api: {
    endpoints: {
      base: '/api/web',
      create: '/api/web',
      update: (id) => `/api/web/${id}`,
      delete: (id) => `/api/web/${id}`,
      list: '/api/web',
      detail: (id) => `/api/web/${id}`,
      upload: '/api/upload',
      bulk: '/api/web/bulk',
      reorder: '/api/web/reorder',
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
      collectionName: 'Web'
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
    
    // Image fields for upload and display
    imagesField: [],
    
    // URL fields for link rendering
    urlField: ["web_url"],
    
    // Required fields for validation (all fields are optional per Prisma schema)
    requiredFields: [],
    
    // All data fields available (matching Prisma schema)
    dataField: [
      'id', '_id',
      'web_url', 'tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 
      'mark', 'tag_source', 'order', 'updatedAt'
    ],
    
    // Display order for fields
    fieldShowOrder: [
      'web_url', 'tag_en', 'tag_cn', 'type', 'order', 
      'caption_en', 'caption_cn', 'mark', 'tag_source', 'updatedAt'
    ],
    
    // Array fields for special handling
    arrayFields: [],
    
    // Valid fields for API operations
    validFields: [
      '_id', 'id',
      'web_url', 'tag_en', 'tag_cn', 'type', 'caption_en', 'caption_cn', 
      'mark', 'tag_source', 'order', 'updatedAt'
    ],
  },

  // Component Configuration
  components: {
    createFormComponent: WebForm,
    editFormComponent: WebEditForm,
  },

  // Settings Configuration
  settings: {
    // Language filtering (webs don't have language field but use tag_en/tag_cn)
    useLanguage: false,
    languageField: null,
    
    // Pagination settings
    pagination: {
      defaultPageSize: 20,
      pageSizeOptions: [10, 20, 50, 100],
    },
    
    // Upload settings
    upload: {
      maxFileSize: 10 * 1024 * 1024, // 10MB for web assets
      acceptedFormats: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      uploadPath: '/uploads/webs/',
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
      cardImageAspectRatio: 'aspect-square',
      defaultImagePlaceholder: FALLBACK_WEB_THUMBNAIL,
      showFieldLabels: true,
      showExpandArrow: true,
      showDetailButton: true,
    },
  },

  // Labels Configuration - Imported from web_labels.js
  typeOptions: [],
  languageOptions: [],
  statusOptions: [],
  labels: webLabels,

  // Display Configuration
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
    return getWebLabel(key, language);
  },

  // Helper function to get filter configurations
  getFilterConfigs: function(getLabel) {
    return this.filters.getFilterConfigs(getLabel);
  },

  // Attach to config for unified access
  getFieldGroups: getFieldGroupsWeb,
};

// Configuration validation helper
// Get type option helper - use either the imported one or the new implementation
// Enhanced API helpers for web
// Enhanced field details for consistent usage across components
// Utility functions for web handling
// Helper to match a web's URL by a subject's title or provided title
// Export default webConfig

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
export const webManagerConfig = {
  ui: { layout: "collection" },
  key: "web",
  api: "/api/web",
  title: { en: "Web", cn: "网页" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#55606E",

  createHref: "/manager/web/create",
  batchEditHref: "/manager/web/batch_edit",
  editHref: (id) => `/manager/web/${id}/edit`,
  exportFn: (rows, isCn) => formatWebDataForCSV(rows, isCn),

  languageField: null,

  primaryField: { en: "tag_en", cn: "tag_cn" },
  orderKey: "order",
  subtitleField: { en: "tag_cn", cn: "tag_en" },
  metaFields: ["type", "tag_source"],
  bodyField: { en: "caption_en", cn: "caption_cn" },
  coverField: null,
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [
      { key: "type", label: { en: "Type", cn: "类型" } },
      { key: "tag_source", label: { en: "Source", cn: "来源" } },
    ],
  },
  links: [{ field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true }],

  searchPlaceholder: {
    en: "Search tag, caption, source…",
    cn: "搜索标签、说明、来源…",
  },
  searchFields: ["tag_en", "tag_cn", "caption_en", "caption_cn", "type", "tag_source"],

  filters: [
    {
      field: "type",
      allLabel: { en: "Type: All", cn: "类型：全部" },
      ariaLabel: { en: "Filter by type", cn: "按类型筛选" },
      width: 100,
    },
    {
      field: "tag_source",
      allLabel: { en: "Source: All", cn: "来源：全部" },
      ariaLabel: { en: "Filter by source", cn: "按来源筛选" },
      width: 110,
    },
  ],

  emptyMessage: { en: "No web entries yet.", cn: "暂无网页条目。" },
  accordionOver: 10,
};
