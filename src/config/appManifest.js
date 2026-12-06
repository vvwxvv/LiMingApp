/**
 * appManifest.js — the SINGLE manifest the app factory reads.
 *
 * Maps every schema to its parts (labels, config, layout, routes) so a
 * generator can produce a whole project by reading this one list — instead of
 * knowing where each piece lives. Per-schema files stay one-per-schema; this
 * file only *links* them.
 *
 * Convention:
 *   labels   → src/components/labels/<schema>_labels.js   ({ fields, tabs, buttons })
 *   config   → src/config/<schema>Config.js
 *   routes   → /manager/<key>[/create | /reorder | /order]
 */

const SCHEMAS = [
  { key: "artwork",        label: "artwork_labels",        config: "artworkConfig",        order: true },
  { key: "video",          label: "video_labels",          config: "videoConfig" },
  { key: "series",         label: "series_labels",         config: "seriesConfig" },
  { key: "resume",         label: "resume_labels",         config: "resumeConfig" },
  { key: "web",            label: "web_labels",            config: "webConfig" },
  { key: "writing",        label: "writing_labels",        config: "writingConfig" },
  { key: "event",          label: "event_labels",          config: "eventConfig" },
  { key: "bibliography",   label: "bibliography_labels",   config: "bibliographyConfig" },
  { key: "enquire",        label: "enquire_labels",        config: "enquireConfig" },
  { key: "image",          label: "image_labels",          config: "imageConfig" },
  { key: "exhibition",     label: "exhibition_labels",     config: "exhibitionConfig" },
  { key: "about",          label: "about_labels",          config: "aboutConfig" },
  { key: "artist_contact", label: "artist_contact_labels", config: "artistContactConfig" },
  { key: "subscribe",      label: "subscribe_labels",      config: "subscribeConfig" },
  { key: "meta",           label: "meta_labels",           config: "metaConfig" },
  { key: "form_setting",   label: "form_setting_labels",   config: "formSettingConfig" },
  { key: "users",          label: "users_labels",          config: "usersConfig" },
];

const cap = (s) => String(s).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const SCHEMA_KEYS = SCHEMAS.map((s) => s.key);

export function getSchema(key) {
  return SCHEMAS.find((s) => s.key === key) || null;
}

export function schemaRoutes(key) {
  const k = key.replace(/_/g, "-");
  const r = { list: "/manager/" + k, create: "/manager/" + k + "/create", reorder: "/manager/" + k + "/reorder" };
  if (getSchema(key)?.order) r.order = "/manager/" + k + "/order";
  return r;
}

export function schemaTitle(key) {
  return cap(key);
}


/**
 * LAYOUTS — shared UI shells. A page composes one of these with a schema's
 * config + labels; the factory swaps shells here without touching pages.
 * (string names — resolved by the page, keeps the manifest side-effect free.)
 */
export const LAYOUTS = {
  form:     "ManagerCreateEditFormLayout",
  reorder:  "ManagerReorderLayout",
  order:    "ManagerOrderPageLayout",
  collection: "ManagerCollectionLayout",
  excel:    "ManagerExcelEditLayout",
  settings: "ManagerFormSettingsLayout",
  nav:      "ManagerNavDrawer",
  footer:   "ManagerFooter",
  topbar:   "ManagerTopBar",
};

export default SCHEMAS;
