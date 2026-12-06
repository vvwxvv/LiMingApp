import { L } from "@/components/labels/common_labels";
import ArtistContactForm from "@/modules/manager/components/forms/ArtistContactForm";
import ArtistContactEditForm from "@/modules/manager/components/forms/ArtistContactEditForm";
import { createComprehensiveArtistContactExport } from "@/modules/manager/utils/artistContactExportUtils";

const artistContactLabels = {
  page: { title: { en: "Artist Contact", cn: "艺术家联系" }, subtitle: { en: "Artist Contact", cn: "艺术家联系" }, description: { en: "Manage artist contact entries", cn: "管理艺术家联系条目" } },
  fields: { artistName: L.artist_name, email: L.email, phone: L.phone, address: L.address, socialMedia: L.social_media, web_url: L.web_url, language: L.language },
  UI_TEXT: { create: { en: "Create", cn: "新建" }, edit: L.edit, delete: L.delete, save: L.save, cancel: L.cancel, confirmDelete: L.confirm_delete },
};

export const artistContactConfig = {
  itemUrl: "artist-contact", schemaName: "ArtistContact",
  api: {
    endpoints: { base: "/api/artist-contact", create: "/api/artist-contact", update: (id) => `/api/artist-contact/${id}`, delete: (id) => `/api/artist-contact/${id}`, list: "/api/artist-contact", detail: (id) => `/api/artist-contact/${id}` },
    methods: { create: "POST", update: "PUT", delete: "DELETE", list: "GET", detail: "GET" },
    headers: { "Content-Type": "application/json" }, uploadHeaders: {}, languageParam: "language", defaultLimit: 10000,
    config: { enablePagination: false, enableSearch: true, enableSorting: true, defaultPageSize: 10000, maxPageSize: 10000, collectionName: "ArtistContact" },
  },
  page: { title: artistContactLabels.page.title, subtitle: artistContactLabels.page.subtitle, description: artistContactLabels.page.description },
  fields: {
    imagesField: [], urlField: ["web_url"], arrayFields: ["address"], requiredFields: [],
    searchableFields: ["artistName", "email", "phone", "address"],
    sortableFields: ["artistName", "email"], filterableFields: ["language"],
    mainFields: ["artistName", "email", "phone"], expandedFields: ["address", "socialMedia", "web_url"],
    dataField: ["artistName", "email", "phone", "address", "socialMedia", "web_url", "language"],
    fieldShowOrder: ["artistName", "email", "phone", "address", "socialMedia", "web_url", "language"],
    validFields: ["id", "artistName", "email", "phone", "address", "socialMedia", "web_url", "language", "updatedAt"],
  },
  components: { createFormComponent: ArtistContactForm, editFormComponent: ArtistContactEditForm },
  settings: { useLanguage: true, languageField: "language", pagination: { defaultPageSize: 20, pageSizeOptions: [10, 20, 50, 100] }, display: { cardImageAspectRatio: "aspect-square", defaultImagePlaceholder: "/placeholder.png", showFieldLabels: true, showExpandArrow: true, showDetailButton: true } },
  filters: [],
  typeOptions: [],
  statusOptions: [],
  sortOptions: {},
  display: {},
  labels: artistContactLabels, typeOptions: [],
  languageOptions: [{ value: "CN", label_en: "Chinese", label_cn: "中文" }, { value: "EN", label_en: "English", label_cn: "英文" }],
};
export default artistContactConfig;

// ============================================================
// MANAGER LIST CONFIG (merged — one file per collection)
// ============================================================
/**
 * ===========================================================================
 * WHAT   Artist contact — manager list config
 * USED   /manager/artist-contact  ->  <ManagerCollectionLayout config={...} />  (List only)
 * LOGIC  A page passes this object to the shared layout. The layout reads
 *        fields, then filters, grouping, rows/cards. Filters are derived from
 *        the filter list in this file (or a *_FILTER_FIELDS block). Nothing
 *        else imports this file.
 * EDIT   The *_FIELDS / *_FILTER_FIELDS / ROUTES blocks at the top, then the
 *        view options below.
 * ===========================================================================
 */

/**
 * Artist contact — manager list config (editorial list only; no cards).
 * Each entry is a contact block, not an image, so no cardView.
 */
export const artistContactManagerConfig = {
  ui: { layout: "collection" },
  key: "artist_contact",
  api: "/api/artist-contact",
  title: { en: "Artist Contacts", cn: "艺术家联系" },
  // Collection accent — the header chip uses this, so the page is
  // identifiable at a glance.
  accentColor: "#7E6B4F",

  createHref: "/manager/artist-contact/create",
  editHref: (id) => `/manager/artist-contact/${id}/edit`,
  exportFn: (rows, isCn) => createComprehensiveArtistContactExport(rows, isCn),

  languageField: "language",
  itemNoun: { en: "contact", cn: "条" },

  primaryField: "artist_name",
  metaFields: ["email", "phone"],
  bodyFields: ["address", "social_media"],
  coverField: null,
  links: [
    { field: "web_url", label: { en: "Website", cn: "网页" }, showHost: true },
  ],

  searchPlaceholder: {
    en: "Search name, email, phone…",
    cn: "搜索姓名、邮箱、电话…",
  },
  searchFields: [
    "artist_name",
    "email",
    "phone",
    "address",
    "social_media",
    "web_url",
  ],

  filters: [
    {
      field: "artist_name",
      allLabel: { en: "Artist: All", cn: "艺术家：全部" },
      ariaLabel: { en: "Filter by artist", cn: "按艺术家筛选" },
      width: 110,
    },
  ],

  groupBy: {
    default: "none",
    caption: { en: "Group", cn: "分组" },
    allLabel: { en: "None", cn: "不分组" },
    options: [
      {
        value: "letter",
        kind: "letter",
        field: "artist_name",
        label: { en: "A–Z", cn: "字母 A–Z" },
      },
    ],
  },

  sortRows: (a, b) => {
    const ao = Number(a?.order);
    const bo = Number(b?.order);
    const aHas = Number.isFinite(ao) && String(a?.order ?? "").trim() !== "";
    const bHas = Number.isFinite(bo) && String(b?.order ?? "").trim() !== "";
    if (aHas && bHas && ao !== bo) return ao - bo;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return String(a?.artist_name || "").localeCompare(String(b?.artist_name || ""));
  },

  emptyMessage: { en: "No artist contacts yet.", cn: "暂无艺术家联系。" },
  accordionOver: 10,
};
