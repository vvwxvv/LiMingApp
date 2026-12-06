"use client";

import React, { useContext } from "react";
import { motion } from "framer-motion";
import PDFViewerButton from "@/components/buttons/PDFViewerButton";
import HammerStrike from "@/components/animations/HammerStrike";
import ThemeToggleButton from "@/components/buttons/ThemeToggleButton";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useFont from "@/hooks/useFont";
import useArtistIdentity from "@/hooks/useArtistIdentity";

// ═══════════════════════════════════════════════════════════════════════════
//  ▼  EDIT HERE — construction screen: geometry + copy. Nothing else.  ▼
// ═══════════════════════════════════════════════════════════════════════════
const UI = {
  progress: 90,        // 0–100
  fadeFloor: 0.55,     // word pulse never dips below this
  showPdfCta: true,    // false = never show the portfolio button
  gridWide: 0.055,     // 64px grid, drawn in the theme ink
  gridFine: 0.022,     // 8px grid
  display: "'Cormorant Garamond', 'Georgia', serif",
  ui: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  copy: {
    status: { cn: "网站建设中", en: "Site in progress" },
    word1: { cn: "即将", en: "UNDER" },
    word2: { cn: "呈现", en: "CONSTRUCTION" },
    sub: { cn: "正在准备中，敬请期待", en: "Creating something extraordinary" },
    progress: { cn: "进度", en: "Progress" },
    pdf: { cn: "查看作品集", en: "Portfolio" },
    ticker: { cn: "建设中", en: "UNDER CONSTRUCTION" },
  },
};
// ═══════════════════════════════════════════════════════════════════════════
//  ▲  stop editing above this line  ▲
// ═══════════════════════════════════════════════════════════════════════════

const pick = (pair, isCn) => (isCn ? pair.cn : pair.en);

/* Two hairline grids, painted in the theme ink at low opacity. */
const GridBackdrop = ({ ink }) => {
  const line = `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: UI.gridWide, backgroundImage: line, backgroundSize: "64px 64px" }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: UI.gridFine, backgroundImage: line, backgroundSize: "8px 8px" }} />
    </>
  );
};

/* Four crop marks in the corners. */
const Corners = ({ ink }) => {
  const tick = { position: "absolute", width: 26, height: 26, pointerEvents: "none", borderColor: ink, opacity: 0.35 };
  return (
    <>
      <div style={{ ...tick, top: 20, left: 20, borderTop: "1px solid", borderLeft: "1px solid" }} />
      <div style={{ ...tick, top: 20, right: 20, borderTop: "1px solid", borderRight: "1px solid" }} />
      <div style={{ ...tick, bottom: 20, left: 20, borderBottom: "1px solid", borderLeft: "1px solid" }} />
      <div style={{ ...tick, bottom: 20, right: 20, borderBottom: "1px solid", borderRight: "1px solid" }} />
    </>
  );
};

export default function ConstructionBWPageComponent() {
  const { nameEn, nameCn, pdfUrl } = useArtistIdentity();
  const { isCn, toggleLanguage } = useContext(LanguageContext);
  
  const { typeScale } = useFont();

  // Pure monochrome: day = white paper + black ink, night = black + white.
  const bg = "var(--color-bg)";
  const ink = "var(--color-fg)";
  const dim = "var(--fg-62)";
  const faint = "var(--fg-45)";
  const hair = "var(--hairline-mid)";

  const brand = String((isCn ? nameCn : nameEn) || nameEn || nameCn || "").trim();
  // The portfolio CTA exists only when the About record really holds a PDF.
  const hasPdf = UI.showPdfCta && Boolean(String(pdfUrl || "").trim());
  const year = new Date().getFullYear();

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", backgroundColor: bg, color: ink }}>
      <GridBackdrop ink={ink} />
      <Corners ink={ink} />

      {/* ── Flying hairlines: slow, transform-only, never in the way ─────── */}
      <div className="uc-sky" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`uc-line uc-line-${i}`} style={{ background: hair }} />)}
      </div>


      {/* ── Centre: type only ────────────────────────────────────────────── */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", padding: "72px 24px 132px", textAlign: "center" }}>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}
          style={{ position: "relative", display: "inline-block", fontFamily: UI.ui, fontSize: "var(--font-size-2xs)",
            letterSpacing: "0.34em", textTransform: "uppercase", color: faint, marginBottom: 26 }}>
          {/* The hammer works on the first line: SITE IN PROGRESS. */}
          <span style={{ position: "absolute", left: "-2.1em", top: "-0.9em", pointerEvents: "none" }}>
            <HammerStrike color={ink} size="clamp(22px, 2.1vw, 30px)" speed={2.8} dust={6} />
          </span>
          {pick(UI.copy.status, isCn)}
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ margin: 0, fontFamily: UI.display, fontWeight: 300, color: ink,
            fontSize: `clamp(${Math.round(typeScale.heroTitle.size * 0.45)}px, 8vw, ${typeScale.heroTitle.size}px)`,
            lineHeight: typeScale.heroTitle.lineHeight, letterSpacing: "0.02em" }}>
          {brand}
        </motion.h1>

        <div style={{ width: 74, height: 1, background: hair, margin: "26px 0 24px" }} />

        {/* Word 1 solid, word 2 outlined — ink and paper only. */}
        <div style={{ fontFamily: UI.ui, fontWeight: 600, textTransform: "uppercase", color: ink,
          fontSize: "clamp(1rem, 3.1vw, 1.8rem)", lineHeight: 1.25, letterSpacing: "0.26em" }}>
          <motion.div animate={{ opacity: [UI.fadeFloor, 1, UI.fadeFloor] }} transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }} style={{ color: ink }}>
            {pick(UI.copy.word1, isCn)}
          </motion.div>
          <motion.div animate={{ opacity: [1, UI.fadeFloor, 1] }} transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 2.3 }}
            style={{ WebkitTextStroke: `1px ${ink}`, color: "transparent" }}>
            {pick(UI.copy.word2, isCn)}
          </motion.div>
        </div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.8 }}
          style={{ margin: "22px 0 0", fontFamily: UI.ui, fontSize: "var(--font-size-fine)", letterSpacing: "0.06em", color: dim }}>
          {pick(UI.copy.sub, isCn)}
        </motion.p>

        {hasPdf && (
          <div style={{ marginTop: 32 }}>
            <PDFViewerButton pdfUrl={pdfUrl} buttonText={UI.copy.pdf} titleCn="作品集" titleEn="Portfolio"
              authorCn={nameCn} authorEn={nameEn}
              style={{ padding: "12px 26px", borderRadius: 0, fontSize: "var(--font-size-2xs)", letterSpacing: "0.26em",
                textTransform: "uppercase", borderColor: ink, color: ink }} />
          </div>
        )}
      </div>

      {/* ── Footer rule: ticker · year · progress · theme switch ─────────── */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
        <style>{`
          @keyframes uc-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          .uc-ticker { animation: uc-ticker 26s linear infinite; }
          @media (prefers-reduced-motion: reduce) { .uc-ticker { animation: none; } }
          /* Full-screen on every viewport: the footer keeps only what fits. */
          .uc-foot { display: flex; align-items: center; justify-content: space-between; gap: 14px;
            flex-wrap: wrap; padding: 12px clamp(14px, 4vw, 26px) 16px; }
          .uc-progress { display: flex; align-items: center; gap: 10px; width: 190px; }
          .uc-lang { display: inline-flex; align-items: center; gap: 6px; }
          /* min 24x24 hit area (WCAG 2.2 AA): "EN" is 19px wide on its own, and a
             19px target on a phone is a miss waiting to happen. */
          .uc-lang button { background: none; border: 0; padding: 0; cursor: pointer; font: inherit;
            min-width: 24px; min-height: 24px; display: inline-flex; align-items: center; justify-content: center;
            letter-spacing: inherit; text-transform: inherit; color: inherit; opacity: 0.55; }
          .uc-lang button[aria-pressed="true"] { opacity: 1; text-decoration: underline; text-underline-offset: 4px; }
          .uc-lang button:hover { opacity: 1; }
          @media (max-width: 640px) {
            .uc-progress, .uc-copy { display: none; }
            .uc-foot { justify-content: flex-end; padding-bottom: calc(14px + env(safe-area-inset-bottom)); }
          }
          @media (max-height: 560px) {
            .uc-foot { padding-bottom: 10px; }
          }

          /* ── decorative layer ─────────────────────────────────────────────
             Only transform + opacity animate, so the page keeps its pace on a
             phone; everything stops under prefers-reduced-motion. */
          .uc-sky { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
          .uc-line { position: absolute; left: -18%; width: clamp(90px, 14vw, 190px); height: 1px;
            opacity: 0.22; animation: uc-fly 22s linear infinite; will-change: transform; }
          .uc-line-0 { top: 18%; animation-duration: 26s; animation-delay: -3s; }
          .uc-line-1 { top: 34%; animation-duration: 19s; animation-delay: -9s; opacity: 0.14; }
          .uc-line-2 { top: 52%; animation-duration: 31s; animation-delay: -14s; opacity: 0.2; }
          .uc-line-3 { top: 68%; animation-duration: 23s; animation-delay: -6s; opacity: 0.12; }
          .uc-line-4 { top: 82%; animation-duration: 29s; animation-delay: -18s; }
          @keyframes uc-fly {
            from { transform: translate3d(0, 0, 0) rotate(-8deg); }
            to   { transform: translate3d(135vw, -4vh, 0) rotate(-8deg); }
          }

          @media (max-width: 640px) {
            .uc-line-1, .uc-line-3 { display: none; }
          }
          @media (prefers-reduced-motion: reduce) {
            .uc-line { animation: none !important; }
          }
        `}</style>
        <div style={{ borderTop: `1px solid ${hair}`, overflow: "hidden", padding: "11px 0" }}>
          <div className="uc-ticker" style={{ display: "flex", width: "max-content", gap: 56, whiteSpace: "nowrap",
            fontFamily: UI.ui, fontSize: "var(--font-size-3xs)", letterSpacing: "0.4em", color: faint }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} style={{ color: "inherit" }}>{pick(UI.copy.ticker, isCn)}</span>
            ))}
          </div>
        </div>

        <div className="uc-foot" style={{ fontFamily: UI.ui, fontSize: "var(--font-size-3xs)", letterSpacing: "0.24em",
          textTransform: "uppercase", color: faint }}>
          <span className="uc-copy" style={{ color: "inherit" }}>{`© ${year} ${brand}`}</span>

          <span className="uc-progress">
            <span style={{ color: faint }}>{pick(UI.copy.progress, isCn)}</span>
            <span style={{ position: "relative", flex: 1, height: 1, background: hair }}>
              <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${UI.progress}%`, background: ink }} />
            </span>
            <span style={{ color: faint }}>{UI.progress}%</span>
          </span>

          <span style={{ display: "inline-flex", alignItems: "center", gap: 16 }}>
            {/* The only control besides day/night: the site is sealed, so the
                language switch is the one thing a visitor still needs. */}
            <span className="uc-lang" role="group" aria-label={isCn ? "语言" : "Language"}>
              <button type="button" aria-pressed={!isCn} onClick={() => isCn && toggleLanguage()}>EN</button>
              <span aria-hidden style={{ opacity: 0.35 }}>/</span>
              <button type="button" aria-pressed={isCn} onClick={() => !isCn && toggleLanguage()}>中文</button>
            </span>
            <ThemeToggleButton size={16} style={{ color: ink }} />
          </span>
        </div>
      </div>
    </div>
  );
};
