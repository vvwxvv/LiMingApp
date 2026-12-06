import { TEXT_CONFIG } from "./exhibitionDetailConfig";
/* exhibitionDetailHelpers - pure helpers for the exhibition page (dates, paragraphs,
   responsive numbers, type styles, slugs, metadata labels). Split out of the same
   component; no React, no side effects. */

function formatSimpleDateRange(start, end) {
  if (!start && !end) return "";
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

function extractParagraphs(content) {
  if (!content) return [];

  const splitLines = (str) =>
    str
      .split(/\r?\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

  if (Array.isArray(content)) {
    return content.flatMap((item) =>
      typeof item === "string" ? splitLines(item) : []
    );
  }

  if (typeof content === "string") {
    return splitLines(content);
  }

  return [];
}

function pickResponsive(cfg, isMobile, key = "fontSize") {
  const d = cfg[`${key}Desktop`];
  const m = cfg[`${key}Mobile`];
  if (d != null || m != null) {
    return isMobile ? m ?? d : d ?? m;
  }
  return cfg[key];
}

function resolveColor(cfg, themeText) {
  return cfg.color || TEXT_CONFIG.BASE_COLOR || themeText;
}

function resolveFont(cfg, fonts) {
  return (cfg.role && fonts[cfg.role]) || fonts.detailBody;
}

function textSx(cfg, ctx) {
  const sx = {
    fontFamily: resolveFont(cfg, ctx.fonts),
    fontSize: pickResponsive(cfg, ctx.isMobile, "fontSize"),
    fontWeight: cfg.fontWeight,
    color: resolveColor(cfg, ctx.themeText),
    opacity: cfg.opacity,
    lineHeight: cfg.lineHeight,
  };
  if (cfg.letterSpacing) sx.letterSpacing = cfg.letterSpacing;
  if (cfg.textAlign) sx.textAlign = cfg.textAlign;
  if (cfg.textTransform) sx.textTransform = cfg.textTransform;
  if (cfg.italic) sx.fontStyle = "italic";
  return sx;
}

// Deterministic-per-render random sample (Fisher–Yates), capped at `n`.
// Callers memoize this against a stable dependency (e.g. the image id
// list) so the picked set doesn't reshuffle on every re-render.
function sampleRandom(arr, n) {
  const pool = [...arr];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

const makeSlug = (t = "") =>
  t
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\p{L}\p{N}_-]/gu, "");

export {
  formatSimpleDateRange,
  extractParagraphs,
  pickResponsive,
  textSx,
  sampleRandom,
  makeSlug,
};
