/* exhibitionDetailConfig - design tokens and copy for the exhibition page.
   Split out of ExhibitionDetailPageComponent.jsx; no React, no logic. */

const BODY_TEXT_SIZE = "12px";

// ============================================================
// TEXT / TYPOGRAPHY CONFIG — tune every piece of text here
// ------------------------------------------------------------
//  QUICK MAP:
//    • Big page title            → TITLE            (26/22, unchanged)
//    • Subtitle / Date           → SUBTITLE / DATE  (kept for hierarchy)
//    • Section labels            → SECTION_HEADING  ▸ News font family,
//        15px, light weight (see note below)
//    • Body copy / caption       → BODY_TEXT_SIZE (12px, About body)
//    • Nav tabs                  → NAV_TAB          (small anchors, unchanged)
//    • Metadata field labels     → METADATA_LABEL   (micro-label, unchanged)
//
//  color: null falls back to BASE_COLOR → theme text.
// ============================================================
const TEXT_CONFIG = {
  BASE_COLOR: null,

  NAV_TAB: {
    role: "detailMetaLabel",
    fontSizeDesktop: "13px",
    fontSizeMobile: "12px",
    fontWeight: 500,
    color: null,
    opacity: 0.55,
    activeOpacity: 1,
    letterSpacing: "0.02em",
    lineHeight: 1.4,
  },

  TITLE: {
    role: "detailTitle",
    fontSizeDesktop: "26px",
    fontSizeMobile: "22px",
    fontWeight: 500,
    color: null,
    opacity: 1,
    letterSpacing: "0.01em",
    lineHeight: 1.3,
    marginBottom: 16,
    italicizeBeforeColon: true,
  },

  ARTISTS_LINE: {
    role: "detailMetaValue",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 14/13)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.85,
    letterSpacing: "0em",
    lineHeight: 1.6,
    marginBottom: 4,
  },

  PREFACE_LINE: {
    role: "detailMetaValue",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 14/13)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.85,
    letterSpacing: "0em",
    lineHeight: 1.6,
    marginBottom: 0,
  },

  SUBTITLE: {
    role: "detailSubtitle",
    fontSizeDesktop: "16px", // kept — hierarchy
    fontSizeMobile: "15px",
    fontWeight: 400,
    color: null,
    opacity: 0.7,
    letterSpacing: "0em",
    lineHeight: 1.5,
    marginBottom: 8,
  },

  DATE: {
    role: "detailDate",
    fontSizeDesktop: "14px", // kept — hierarchy
    fontSizeMobile: "13px",
    fontWeight: 600,
    color: null,
    opacity: 0.9,
    letterSpacing: "0.02em",
    lineHeight: 1.5,
    marginBottom: 0,
  },

  COVER_CAPTION: {
    role: "detailCaption",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 13/12)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.5,
    letterSpacing: "0em",
    lineHeight: 1.5,
    italic: true,
    marginBottom: 0,
  },

  INTRO: {
    role: "detailBody",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 14)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.85,
    letterSpacing: "0em",
    lineHeight: 1.8,
    textAlign: "justify",
    marginBottom: 16,
  },

  DESCRIPTION: {
    role: "detailBody",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 14)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.85,
    letterSpacing: "0em",
    lineHeight: 1.8,
    textAlign: "justify",
    marginBottom: 16,
  },

  // ▸▸ SECTION LABELS ("Works" / "Related Artists") ◂◂
  //   Font family comes from `labelFont` (useFont() no-role) in the
  //   component, overriding `role` below — same family as the News
  //   page heading.
  //   Size is intentionally smaller than the News heading (15px, not
  //   25px) and light-weight (300) rather than bold, so these read as
  //   quiet section dividers rather than competing with the page title.
  //   ↩ To restore the old micro-divider look: fontSize 11/11, fontWeight
  //     700, letterSpacing "0.15em", opacity 0.6, textTransform "uppercase".
  SECTION_HEADING: {
    fontSizeDesktop: "15px",
    fontSizeMobile: "15px",
    fontWeight: 300,          // thin/light — not bold
    lineHeight: "normal",
    letterSpacing: "0.01em",
    color: "theme",
    opacity: 1,
  },

  ARTIST_LINK: {
    role: "detailLink",
    fontSizeDesktop: "15px",
    fontSizeMobile: "13px",
    fontWeight: 400,
    color: null,
    idleOpacity: 0.75,
    hoverOpacity: 1,
    lineHeight: 1.5,
  },

  METADATA_LABEL: {
    role: "detailMetaLabel",
    fontSizeDesktop: "12px",
    fontSizeMobile: "12px",
    fontWeight: 500,
    color: null,
    opacity: 0.45,
    letterSpacing: "0.12em",
    lineHeight: 1.5,
    textTransform: "uppercase",
  },

  METADATA_VALUE: {
    role: "detailMetaValue",
    fontSizeDesktop: BODY_TEXT_SIZE, // → 12px (was 15)
    fontSizeMobile: BODY_TEXT_SIZE,
    fontWeight: 400,
    color: null,
    opacity: 0.9,
    letterSpacing: "0em",
    lineHeight: 1.6,
  },
};

// ============================================================
// LAYOUT / SPACING CONFIG — all gaps between sections (px)
// ============================================================
const LAYOUT_CONFIG = {
  NAV_MB_DESKTOP: 40,
  NAV_MB_MOBILE: 28,

  INSTALLATION_MB_DESKTOP: 56,
  INSTALLATION_MB_MOBILE: 32,

  HEADER_MB_DESKTOP: 40,
  HEADER_MB_MOBILE: 28,

  COVER_MB_DESKTOP: 64,
  COVER_MB_MOBILE: 40,

  BODY_MT: 8,
  BODY_BLOCK_GAP: 32,
  PARA_TO_IMAGE_GAP: 8,

  DOWNLOAD_BUTTON_MT: 24,

  VIDEO_MT: 48,
  VIDEO_MB: 48,

  WORKS_MT_DESKTOP: 72,
  WORKS_MT_MOBILE: 56,
  RELATED_ARTISTS_MT: 56,

  METADATA_MT_DESKTOP: 80,
  METADATA_MT_MOBILE: 64,
  METADATA_PT_DESKTOP: 40,
  METADATA_PT_MOBILE: 32,
  METADATA_ROW_PY_DESKTOP: 20,
  METADATA_ROW_PY_MOBILE: 16,
  METADATA_LABEL_MINWIDTH: 200,
};

// ============================================================
// INSTALLATION VIEWS ROW — up to 3 images shown at the very
// top of the page (randomly picked from the gallery images each
// time the exhibition's image set changes).
// ============================================================
const INSTALLATION_CONFIG = {
  MAX_IMAGES: 3,
  GAP_DESKTOP: 16,
  GAP_MOBILE: 8,
  ASPECT_RATIO: "4/3",
  COLUMNS_MOBILE: 1,
};

// ============================================================
// WORKS GRID — full matched-artwork grid at the bottom,
// styled to match the "Related Artworks" grid on the artist
// detail page: image, then artist name / italic title, year.
// ============================================================
const WORKS_GRID_CONFIG = {
  GRID_MODE_DESKTOP: "fixed",
  GRID_COLUMNS_DESKTOP: 4,
  GRID_MIN_COLUMN_WIDTH_DESKTOP: 250,

  GRID_MODE_MOBILE: "fixed",
  GRID_COLUMNS_MOBILE: 2,
  GRID_MIN_COLUMN_WIDTH_MOBILE: 150,

  GRID_GAP: 14,
  GRID_ROW_GAP: null,
  GRID_COLUMN_GAP: null,

  IMAGE_TO_TEXT_GAP: "12px",
  CARD_FONT_SIZE_DESKTOP: "12px",
  CARD_FONT_SIZE_MOBILE: "11px",
  CARD_LETTER_SPACING: "0.02em",
  CARD_LINE_HEIGHT: 1.5,
  CARD_META_OPACITY: 0.5,
  HOVER_SCALE: 1.03,
  UNDERLINE_DURATION: 0.25,
};

// ============================================================
// LOADING SCREEN CONFIG — while data is in flight we render a
// completely blank white screen. Deliberately hardcoded (not
// theme-derived) so the loading state never accidentally renders
// black/dark regardless of how the theme resolves.
// ============================================================
const LOADING_CONFIG = {
  BG_COLOR: "var(--color-bg)",
};

// ============================================================
// CONSTANTS & HELPERS
// ============================================================
const FALLBACK_IMAGE = "/no-image.png";
export {
  TEXT_CONFIG,
  LAYOUT_CONFIG,
  INSTALLATION_CONFIG,
  WORKS_GRID_CONFIG,
  LOADING_CONFIG,
  FALLBACK_IMAGE,
};
