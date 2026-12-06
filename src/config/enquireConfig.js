import { L } from "@/components/labels/common_labels";
import { createComprehensiveEnquireExport } from "@/modules/manager/utils/enquireExportUtils";

/* ---------- edit form config ---------- */
// enquireConfig.js — matches Prisma Enquire model

// ============================================================
// LABELS CONFIGURATION
// ============================================================
const enquireLabels = {
  page: {
    title: L.enquiries,
    subtitle: L.enquiry_management,
    description: L.manage_customer_enquiries_and_requests,
  },

  fields: {
    name: L.name,
    email: L.email,
    message: L.message,
    createdAt: L.created_at,
    status: L.status,
  },

  UI_TEXT: {
    enquireManagement: L.enquiry_management,
    create: L.create_new_enquiry,
    edit: L.edit,
    delete: L.delete,
    save: L.save,
    cancel: L.cancel,
    confirmDelete: L.confirm_delete,
    noData: L.no_enquiries_available,
    statusPending: L.pending,
    statusResponded: L.responded,
    statusClosed: L.closed,
  },
};

// ============================================================
// MAIN CONFIGURATION
// ============================================================

export const enquireConfig = {
  itemUrl: "enquire",
  schemaName: "Enquire",

  api: {
    endpoints: {
      base: '/api/enquire',
      create: '/api/enquire',
      update: (id) => `/api/enquire/${id}`,
      delete: (id) => `/api/enquire/${id}`,
      list: '/api/enquire',
      detail: (id) => `/api/enquire/${id}`,
      bulk: '/api/enquire/bulk',
    },
    methods: {
      create: 'POST', update: 'PUT', delete: 'DELETE',
      list: 'GET', detail: 'GET', bulk: 'POST',
    },
    headers: { 'Content-Type': 'application/json' },
    languageParam: 'language',
    defaultLimit: 50,
    config: {
      enableSoftDelete: false,
      enablePagination: true,
      enableSearch: true,
      enableSorting: true,
      defaultPageSize: 50,
      maxPageSize: 1000,
      defaultSortOrder: -1, // -1 for descending (newest first)
      defaultSortField: 'createdAt',
      collectionName: 'Enquire',
    },
  },

  page: {
    title: enquireLabels.page.title,
    subtitle: enquireLabels.page.subtitle,
    description: enquireLabels.page.description,
  },

  fields: {
    imagesField: [],
    urlField: [],
    arrayFields: [],
    requiredFields: ['name', 'email'],
    searchableFields: ['name', 'email', 'message', 'status'],
    sortableFields: ['createdAt', 'status', 'name'],
    filterableFields: ['status'],
    mainFields: ['name', 'email', 'status', 'createdAt'],
    expandedFields: ['message'],
    dataField: [
      'name', 'email', 'message', 'status'
    ],
    fieldShowOrder: [
      'name', 'email', 'status', 'message', 'createdAt'
    ],
    validFields: [
      '_id', 'id', 'name', 'email', 'message', 'createdAt', 'status'
    ],
  },

  components: {},

  settings: {
    useLanguage: false, // Enquiries typically don't need multi-language toggles for the data itself
    pagination: {
      defaultPageSize: 50,
      pageSizeOptions: [20, 50, 100, 200],
    },
    validation: {
      maxMessageLength: 5000,
    },
    display: {
      showFieldLabels: true,
      showExpandArrow: true,
      showDetailButton: true,
    },
  },

  filters: [],
  typeOptions: [],
  languageOptions: [],
  sortOptions: {},
  display: {},
  labels: enquireLabels,
  statusOptions: [
    { value: 'Pending', label_en: 'Pending', label_cn: '待处理' },
    { value: 'Responded', label_en: 'Responded', label_cn: '已回复' },
    { value: 'Closed', label_en: 'Closed', label_cn: '已关闭' },
  ],
};

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
export const enquireManagerConfig = {
  ui: { layout: "collection" },
  key: "enquire",
  api: "/api/enquire",
  title: { en: "Enquiry", cn: "咨询" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#A34A3F",

  createHref: "/manager/enquire/create",
  editHref: (id) => `/manager/enquire/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveEnquireExport(rows, isCn),

  languageField: null,
  // Inbox/subscriber rows are not artist content.
  showArtistMeta: false,
  itemNoun: { en: "enquiry", cn: "条" },
  itemNounPlural: { en: "enquiries", cn: "条" },

  primaryField: "name",
  subtitleField: "email",
  metaFields: ["status", "createdAt"],
  bodyField: "message",
  coverField: null,
  captionFields: ["status", "createdAt"],
  cardView: {
    layout: "grid",
    defaultMode: "grid",
    fields: [
      { key: "status", label: { en: "Status", cn: "状态" } },
      { key: "email", label: { en: "Email", cn: "邮箱" } },
    ],
  },

  searchPlaceholder: {
    en: "Search name, email, message…",
    cn: "搜索姓名、邮箱、留言…",
  },
  searchFields: ["name", "email", "message", "status"],

  filters: [
    {
      field: "status",
      allLabel: { en: "Status: All", cn: "状态：全部" },
      ariaLabel: { en: "Filter by status", cn: "按状态筛选" },
      width: 90,
    },
  ],

  groupBy: {
    default: "status",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      { value: "status", field: "status", label: { en: "Status", cn: "状态" } },
      {
        value: "letter",
        kind: "letter",
        field: "name",
        label: { en: "A–Z", cn: "字母 A–Z" },
      },
    ],
  },

  sortRows: (a, b) => {
    const ad = String(a?.createdAt || "");
    const bd = String(b?.createdAt || "");
    if (ad && bd && ad !== bd) return bd.localeCompare(ad); // newest first
    return String(a?.name || "").localeCompare(String(b?.name || ""));
  },

  emptyMessage: { en: "No enquiries yet.", cn: "暂无咨询。" },
  accordionOver: 10,
};
