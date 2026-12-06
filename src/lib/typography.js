// lib/typography.js
// ===========================================================================
// TYPOGRAPHY — the single source of truth for every font on the site.
//
// Two separate scopes, set independently:
//   SITE     → the public website            CSS vars: --site-*  on :root
//   MANAGER  → the /manager admin (.ed)      CSS vars: --mgr-*   on .ed
//
// Sections (search "// ====="):
//   1. FONT FILES     which typefaces exist (shared by both scopes)
//   2. SITE           website fonts + editable roles
//   3. MANAGER        manager fonts + editable roles
//   4. RESOLVERS      pure functions (no React)
//   5. CSS OUTPUT     @font-face + CSS variables to inject once
//
// Change the website font → edit section 2 only.
// Change the manager font → edit section 3 only.
// ===========================================================================

const L = (en, cn) => ({ en, cn });

// ===== 1. FONT FILES =====================================================
// name      @font-face family name
// fallback  extra names tried before the generic keyword
// generic   CSS keyword used if every name fails
// files     font files in /public (empty = system font, nothing to load)

const FONT_FAMILIES = {
  huaWenFangSong: {
    name: "HuaWenFangSong",
    fallback: [],
    generic: "serif",
    hasCjk: true,
    label: L("HuaWen FangSong", "华文仿宋"),
    kind: L("serif", "衬线"),
    files: [{ src: "/fonts/HuaWenFangSong/HuaWenFangSong.ttf", weight: 400 }],
  },
  andaleMono: {
    name: "AndaleMono",
    fallback: [],
    generic: "monospace",
    hasCjk: false,
    label: L("Andale Mono", "Andale Mono"),
    kind: L("monospace", "等宽"),
    files: [{ src: "/fonts/AndaleMono/AndaleMono.ttf", weight: 400 }],
  },
  sans: {
    name: "Helvetica Neue",
    fallback: ["Helvetica", "Arial"],
    generic: "sans-serif",
    hasCjk: false,
    label: L("Sans (system)", "无衬线（系统）"),
    kind: L("sans-serif", "无衬线"),
    files: [],
  },
  inter: {
    name: "Inter",
    fallback: ["Helvetica Neue", "Helvetica", "Arial"],
    generic: "sans-serif",
    hasCjk: false,
    label: L("Inter (system)", "Inter（系统）"),
    kind: L("sans-serif", "无衬线"),
    files: [],
  },
};

/** System CJK stack for Chinese glyphs when a Latin-only font is chosen.
 *  System fonts, not the bundled 11 MB HuaWenFangSong (which is site-only). */
const SYSTEM_CJK = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';

// ===== 2. SITE ===========================================================

const SITE = {
  key: "site",
  label: L("Website", "前台网站"),
  selector: ":root",
  prefix: "site",
  families: { zh: "huaWenFangSong", en: "andaleMono" },
  groups: [
    { key: "titles", label: L("Titles", "标题") },
    { key: "navigation", label: L("Footer", "页脚") },
  ],
  // family: optional per-language override, e.g. { en: "sans" }. Empty = scope default.
  roles: [
    { key: "heroTitle", group: "titles", size: 64, lineHeight: 1.05, tracking: 0,
      label: L("Construction name", "施工页姓名"),
      where: L("The big name on the construction screen", "施工页正中的大号姓名") },
    { key: "footerLink", group: "navigation", size: 14, lineHeight: 1.9, tracking: 0,
      label: L("Footer links", "页脚链接"),
      where: L("Footer menu list", "页脚菜单列表") },
    { key: "footerMeta", group: "navigation", size: 12, lineHeight: 1.6, tracking: 0,
      label: L("Footer copyright", "页脚版权行"),
      where: L("Copyright and small print", "© 年份 等小字") },
  ],
  // Legacy useFont(role) names on the public site. Family only; sizes stay in components.
  fontRoles: [
    "sectionTitle", "artistListItem", "artistName", "archiveDisplay",
    "navLink", "languageSwitcher",
    "exhibitionCaption", "exhibitionSectionHeading", "yearDropdownLabel", "exhibitionCardLabel",
    "artworkSectionTitle", "artworkCardArtist", "artworkCardCaption", "artworkCardMeta",
    "artworkCardEnquire", "artworkCardFallback",
    "artistListMeta", "artistBio", "artistWorksHeading", "aboutBody",
    "detailTitle", "detailSubtitle", "detailDate", "detailCaption", "detailBody",
    "detailSectionHeading", "detailLink", "detailMetaLabel", "detailMetaValue",
    "bodyText", "body", "input", "button", "label",
  ],
};

// ===== 3. MANAGER ========================================================
// Defaults MUST equal the values currently hard-coded in manager.css,
// so moving to these variables causes zero visual change.

const MANAGER = {
  key: "manager",
  label: L("Manager", "后台管理"),
  selector: ".ed",
  prefix: "mgr",
  families: { zh: "inter", en: "inter" },
  groups: [
    { key: "mgrTitles", label: L("Page titles", "页面标题") },
    { key: "mgrCards", label: L("Cards", "卡片") },
    { key: "lists", label: L("Manager lists", "后台列表") },
    { key: "mgrControls", label: L("Labels & controls", "标签与控件") },
  ],
  roles: [
    { key: "pageTitle", group: "mgrTitles", size: 88, lineHeight: 0.95, tracking: -0.04, family: { en: "sans" },
      label: L("Page title", "页面大标题"),
      where: L("“Artwork.” / “Event.” at the top", "页面顶部的“作品.”“活动.”") },
    { key: "statNumber", group: "mgrTitles", size: 32, lineHeight: 1, tracking: 0,
      label: L("Stat numbers", "统计数字"),
      where: L("104 · 21 · 20 top right", "右上角 104 · 21 · 20") },
    { key: "groupTitle", group: "mgrTitles", size: 44, lineHeight: 1, tracking: -0.02, family: { en: "sans" },
      label: L("Group heading", "分组标题"),
      where: L("“2024”, “C” above each card group", "卡片组上方的“2024”“C”") },
    { key: "plateTitle", group: "mgrCards", size: 24, lineHeight: 1.15, tracking: -0.01, family: { en: "sans" },
      label: L("Plate title", "无封面卡片大字"),
      where: L("Title inside a card with no cover", "无封面卡片中间的标题") },
    { key: "cardTitle", group: "mgrCards", size: 17, lineHeight: 1.35, tracking: 0, family: { en: "sans" },
      label: L("Card title", "卡片标题"),
      where: L("Title under each card", "卡片下方标题") },
    { key: "listTitle", group: "lists", size: 18, lineHeight: 1.35, tracking: 0,
      label: L("List row title", "列表主标题"),
      where: L("Big line of every manager list row", "后台列表每行的大字") },
    { key: "listMeta", group: "lists", size: 12, lineHeight: 1.4, tracking: 0,
      label: L("List row meta", "列表副信息"),
      where: L("Type · year under a list row", "列表行下方的 类型 · 年份") },
    { key: "listBody", group: "lists", size: 13, lineHeight: 1.7, tracking: 0,
      label: L("List row body", "列表正文"),
      where: L("Description inside a list row", "列表行展开后的描述") },
    { key: "cap", group: "mgrControls", size: 10, lineHeight: 1.4, tracking: 0.12,
      label: L("Small caps labels", "小号大写标签"),
      where: L("SHOWING, ORDER, NO COVER, buttons", "SHOWING、ORDER、NO COVER、按钮文字") },
    { key: "control", group: "mgrControls", size: 14, lineHeight: 1.4, tracking: 0, family: { en: "sans" },
      label: L("Dropdown & input values", "下拉与输入值"),
      where: L("“Site order”, “All types”, form inputs", "“Site order”“All types”、表单输入") },
    { key: "search", group: "mgrControls", size: 18, lineHeight: 1.3, tracking: 0, family: { en: "sans" },
      label: L("Search box", "搜索框"),
      where: L("The search input above the filters", "筛选上方的搜索框") },
  ],
  fontRoles: ["managerNavLink"],
};

const SCOPES = { site: SITE, manager: MANAGER };
const LIMITS = { size: [8, 160], lineHeight: [0.8, 3], tracking: [-0.1, 0.5] };

// ===== 4. RESOLVERS ======================================================

const clamp = (n, [min, max]) => Math.min(max, Math.max(min, n));
const round = (n, step) => Math.round(n / step) * step;
const langOf = (lang) => (lang === "zh" || lang === "cn" ? "zh" : "en");
const quote = (name) => "'" + name + "'";
const validFamily = (key) =>
  FONT_FAMILIES[key] || (typeof key === "string" && key.startsWith("custom:")) ? key : "";

const ALL_ROLES = [
  ...SITE.roles.map((r) => ({ ...r, scope: "site" })),
  ...MANAGER.roles.map((r) => ({ ...r, scope: "manager" })),
];
const roleMeta = (key) => ALL_ROLES.find((r) => r.key === key) || null;

/** CSS font-family stack. Latin-only fonts get HuaWenFangSong for Chinese glyphs. */
function familyStack(key) {
  if (typeof key === "string" && key.startsWith("custom:")) {
    return quote(key.slice(7)) + ", " + SYSTEM_CJK;
  }
  const family = FONT_FAMILIES[key] || FONT_FAMILIES.andaleMono;
  const names = [family.name, ...family.fallback].map(quote);
  if (!family.hasCjk) names.push(SYSTEM_CJK);
  return names.join(", ") + ", " + family.generic;
}

/** Shipped defaults for one scope. */
function scopeDefaults(scope) {
  const s = SCOPES[scope];
  return {
    families: { ...s.families },
    roles: Object.fromEntries(
      s.roles.map((r) => [
        r.key,
        { size: r.size, lineHeight: r.lineHeight, tracking: r.tracking ?? 0, family: { en: "", zh: "", ...r.family } },
      ])
    ),
  };
}

function cleanScope(scope, raw = {}) {
  const s = SCOPES[scope];
  const base = scopeDefaults(scope);
  const families = raw.families || {};
  const roles = raw.roles || {};

  const cleanRole = (key) => {
    const d = base.roles[key];
    const v = roles[key] || {};
    const num = (value, fallback, limits, step) => {
      const n = Number(value);
      return Number.isFinite(n) ? round(clamp(n, limits), step) : fallback;
    };
    return {
      size: num(v.size, d.size, LIMITS.size, 1),
      lineHeight: num(v.lineHeight, d.lineHeight, LIMITS.lineHeight, 0.01),
      tracking: num(v.tracking, d.tracking, LIMITS.tracking, 0.005),
      family: {
        en: v.family?.en !== undefined ? validFamily(v.family.en) : d.family.en,
        zh: v.family?.zh !== undefined ? validFamily(v.family.zh) : d.family.zh,
      },
    };
  };

  return {
    families: {
      zh: validFamily(families.zh) || s.families.zh,
      en: validFamily(families.en) || s.families.en,
    },
    roles: Object.fromEntries(s.roles.map((r) => [r.key, cleanRole(r.key)])),
  };
}

/**
 * normalizeTypography(input) → { site, manager }, always complete and safe.
 * Accepts the OLD flat shape { families, roles } too: it is applied to both scopes,
 * and each scope keeps only its own role keys.
 */
function cleanCustomFonts(fonts) {
  if (!Array.isArray(fonts)) return [];
  const seen = new Set();
  const out = [];
  for (const f of fonts) {
    const name = String(f?.name || "").trim();
    const url = String(f?.url || "").trim();
    if (!name || !url || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ name, url, weight: Number.isFinite(Number(f?.weight)) ? Number(f.weight) : 400 });
  }
  return out;
}

export function normalizeTypography(input) {
  const obj = input && typeof input === "object" ? input : {};
  const legacy = !obj.site && !obj.manager && (obj.families || obj.roles);
  return {
    site: cleanScope("site", legacy ? obj : obj.site),
    manager: cleanScope("manager", legacy ? { roles: obj.roles } : obj.manager),
    customFonts: cleanCustomFonts(obj.customFonts),
  };
}

export const DEFAULT_TYPOGRAPHY = { site: scopeDefaults("site"), manager: scopeDefaults("manager"), customFonts: [] };

/**
 * resolveFontFamily(role, lang, families?, scope?) → CSS font-family stack.
 * Kept for existing useFont(role) calls. Never throws, never returns "".
 * scope is detected from the role name when not given.
 */
export function resolveFontFamily(role, lang = "en", families, scope) {
  const l = langOf(lang);
  const s = SCOPES[scope] || (MANAGER.fontRoles.includes(role) || roleMeta(role)?.scope === "manager" ? MANAGER : SITE);
  const chosen = validFamily(families?.[l]) || s.families[l];
  return familyStack(chosen);
}

/** resolveType(role, typography, lang?) → { size, lineHeight, tracking, fontFamily }. */
export function resolveType(role, typography, lang = "en") {
  const meta = roleMeta(role);
  const scope = meta?.scope || "site";
  const t = normalizeTypography(typography)[scope];
  const v = t.roles[role] || { size: 14, lineHeight: 1.5, tracking: 0, family: {} };
  const l = langOf(lang);
  return {
    size: v.size,
    lineHeight: v.lineHeight,
    tracking: v.tracking,
    fontFamily: familyStack(v.family[l] || t.families[l]),
  };
}

/** Kept for existing imports: every legacy role → language family keys. */
export const TYPE_SCALE = Object.fromEntries(
  [...SITE.fontRoles, ...MANAGER.fontRoles].map((role) => {
    const s = MANAGER.fontRoles.includes(role) ? MANAGER : SITE;
    return [role, { zh: s.families.zh, en: s.families.en }];
  })
);

// ----- for the /manager/typography panel ------------------------------

export const FONT_CHOICES = Object.entries(FONT_FAMILIES).map(([key, f]) => ({ key, label: f.label, kind: f.kind }));

export const TYPE_SCOPES = Object.values(SCOPES).map((s) => ({ key: s.key, label: s.label }));

/** Every editable role, each tagged with its scope ("site" | "manager"). */
export const TYPE_ROLES = ALL_ROLES;

export const TYPE_GROUPS = Object.values(SCOPES).flatMap((s) => s.groups.map((g) => ({ ...g, scope: s.key })));

export const rolesOf = (scope) => ALL_ROLES.filter((r) => r.scope === scope);
export const groupsOf = (scope) => TYPE_GROUPS.filter((g) => g.scope === scope);

// ===== 5. CSS OUTPUT =====================================================

const FORMAT = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };

/** @font-face rules. Inject once in the root layout. */
export const FONT_FACE_CSS = Object.values(FONT_FAMILIES)
  .flatMap(({ name, files }) =>
    files.map(({ src, weight = 400, style = "normal" }) => {
      const ext = src.split(".").pop();
      return "@font-face{font-family:'" + name + "';src:url('" + src + "') format('" + (FORMAT[ext] || "truetype") + "');font-weight:" + weight + ";font-style:" + style + ";font-display:swap;}";
    })
  )
  .join("\n");

/** @font-face for the admin-added custom fonts (name + url). */
export function customFontFaceCss(customFonts) {
  return cleanCustomFonts(customFonts)
    .map((f) => {
      const ext = f.url.split(".").pop();
      return "@font-face{font-family:'" + f.name + "';src:url('" + f.url + "') format('" + (FORMAT[ext] || "truetype") + "');font-weight:" + f.weight + ";font-display:swap;}";
    })
    .join("\n");
}

/** Custom fonts as picker choices (selectable family keys "custom:<name>"). */
export function customFontChoices(customFonts) {
  return cleanCustomFonts(customFonts).map((f) => ({
    key: "custom:" + f.name,
    label: { en: f.name, cn: f.name },
    kind: { en: "custom", cn: "自定义" },
  }));
}

/**
 * typographyCss(typography, lang) → CSS variables for BOTH scopes.
 *   :root { --site-font; --site-<role>-font/-size/-lh/-track }
 *   .ed   { --mgr-font;  --mgr-<role>-font/-size/-lh/-track }
 */
export function typographyCss(typography, lang = "en") {
  const l = langOf(lang);
  const t = normalizeTypography(typography);
  return customFontFaceCss(t.customFonts) + "\n" + Object.values(SCOPES)
    .map((s) => {
      const scope = t[s.key];
      const p = "--" + s.prefix;
      const vars = [p + "-font:" + familyStack(scope.families[l])];
      for (const r of s.roles) {
        const v = scope.roles[r.key];
        vars.push(
          p + "-" + r.key + "-font:" + familyStack(v.family[l] || scope.families[l]),
          p + "-" + r.key + "-size:" + v.size + "px",
          p + "-" + r.key + "-lh:" + v.lineHeight,
          p + "-" + r.key + "-track:" + v.tracking + "em"
        );
      }
      return s.selector + "{" + vars.join(";") + "}";
    })
    .join("\n");
}
