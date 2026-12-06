/**
 * orderPageStyles.js
 *
 * ONE source of truth for the visual language of every manager "order" page
 * (Artwork order, Image order, Artist-name hover image, and any future one).
 *
 * Why: the order pages all share the same chrome — a Back button, a bold
 * underlined header label (`PAGE ─ ACTIVE ORDER`), a grey subtitle, a dashed
 * rule, then a sticky toolbar (order switcher + actions) — and that chrome was
 * being copy-pasted per page. Change it here once and every order page follows.
 *
 * Usage:
 *   import { ORDER_PAGE_CSS, orderButtonStyle, orderChipStyle } from
 *     "@/components/order/orderPageStyles";
 *
 *   <style>{ORDER_PAGE_CSS}</style>
 *   <button className="ordbtn" style={orderButtonStyle({ fontFamily, primary: true })}>…</button>
 *
 * …or just use <OrderPageLayout>, which already applies all of these.
 */

/** The <style> block an order page should render once (with `.ordbtn` usages). */
export const ORDER_PAGE_CSS = `
  /* Buttons: no box, no hover/focus outline — text only (bold + shake + underline). */
  .ordbtn{border:0!important;background:transparent!important;box-shadow:none!important}
  .ordbtn:hover,.ordbtn:focus-visible,.ordbtn:active{outline:none!important;border:0!important;background:transparent!important;box-shadow:none!important}
  .lb-nav:hover,.x:hover,.ordinfo-head:hover{outline:none!important;border-color:transparent!important;background:transparent!important;box-shadow:none!important}

  /* Reference info box: bordered 3-column numbered lists. */
  .ordinfo { margin: 18px 0 26px; }
  .ordinfo-head { display: inline-flex; align-items: center; gap: 10px; background: none; border: 0; cursor: pointer; color: var(--color-fg); padding: 0; }
  .ordinfo-title { font-family: ui-monospace, Menlo, monospace; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; }
  .ordinfo-tag { font-family: ui-monospace, Menlo, monospace; font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--fg-45); border: 1px solid var(--border-light); border-radius: 999px; padding: 2px 8px; }
  .ordinfo-toggle { margin-left: 14px; font-family: ui-monospace, Menlo, monospace; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--fg-45); }
  .ordinfo-intro { margin: 12px 0 14px; font-size: 13px; line-height: 1.65; color: var(--fg-45); }
  .ordinfo-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; border: 1px solid var(--color-fg); }
  .ordinfo-col { padding: 18px 22px 22px; border-right: 1px solid var(--border-light); }
  .ordinfo-col:last-child { border-right: 0; }
  .ordinfo-cap { font-family: ui-monospace, Menlo, monospace; font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--fg-45); margin-bottom: 10px; }
  .ordinfo-ol { list-style: none; counter-reset: i; margin: 0; padding: 0; }
  .ordinfo-ol li { counter-increment: i; display: grid; grid-template-columns: 26px 1fr; gap: 6px; font-size: 13px; line-height: 1.6; padding: 8px 0; border-top: 1px solid var(--border-light); }
  .ordinfo-ol li:first-child { border-top: 0; padding-top: 0; }
  .ordinfo-ol li::before { content: counter(i, decimal-leading-zero); font-family: ui-monospace, Menlo, monospace; font-size: 10px; color: var(--border-light); padding-top: 3px; }
  @media (max-width: 900px) { .ordinfo-grid { grid-template-columns: 1fr; } .ordinfo-col { border-right: 0; border-bottom: 1px solid var(--border-light); } }

  /* Hero: eyebrow + big light title + lede + stats (reference order page). */
  .ord-hero { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 48px; padding: 48px 0 28px; border-bottom: 1px solid var(--color-fg); margin-bottom: 24px; }
  .ord-eyebrow { display: flex; gap: 18px; flex-wrap: wrap; font-family: ui-monospace, Menlo, monospace; font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--fg-45); margin-bottom: 18px; }
  .ord-h1 { font-weight: 300; font-size: clamp(44px, 5.6vw, 84px); line-height: .92; letter-spacing: -.045em; margin: 0; }
  .ord-h1 em { font-style: normal; color: var(--border-light); }
  .ord-lede { max-width: 620px; margin-top: 18px; color: var(--fg-45); line-height: 1.65; font-size: 14px; }
  .ord-stats { display: flex; gap: 40px; }
  .ord-stat b { display: block; font-family: ui-monospace, Menlo, monospace; font-weight: 400; font-size: 34px; line-height: 1; color: var(--color-fg); }
  .ord-stat span { display: block; margin-top: 10px; font-family: ui-monospace, Menlo, monospace; font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--fg-45); }
  @media (max-width: 900px) { .ord-hero { grid-template-columns: 1fr; gap: 20px; } .ord-stats { gap: 26px; } }

  /* Card: white, hairline frame. Hover/focus = bold border line + shake (no fill, no shadow). */
  @keyframes ordShake { 0%,100%{transform:translateX(0)} 35%{transform:translateX(-1.5px)} 70%{transform:translateX(1.5px)} }
  .ordcard { transition: border-color .15s ease, box-shadow .15s ease, opacity .2s ease; }
  .ordcard:hover, .ordcard:focus-visible {
    border-color: var(--color-fg) !important;
    box-shadow: inset 0 0 0 1px var(--color-fg);
    animation: ordShake .28s ease-in-out;
  }
  @media (prefers-reduced-motion: reduce) { .ordcard:hover, .ordcard:focus-visible { animation: none; } }

  /* No boxy buttons: text-only, underline on hover/selected (elegant, like the manager filter). */
  .ordbtn { border: 0 !important; background: transparent !important; padding-left: 0 !important; padding-right: 0 !important; }
  /* Buttons are outline-only — never a filled background. */
  .ordbtn {
    transition: opacity 0.15s ease;
    background: transparent !important;
    color: var(--color-fg) !important;
  }
  /* Hover *and* pressed/selected: underline + bold + shake — never a filled background. */
  @keyframes ordShake { 0%,100%{transform:translateX(0)} 35%{transform:translateX(-1px)} 70%{transform:translateX(1px)} }
  .ordbtn:hover:not(:disabled),
  .ordbtn:focus-visible:not(:disabled),
  .ordbtn[aria-pressed="true"],
  .ordbtn[data-active="true"] {
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 2px;
    font-weight: 800;
    animation: ordShake .28s ease-in-out;
  }
  @media (prefers-reduced-motion: reduce) {
    .ordbtn:hover:not(:disabled), .ordbtn[aria-pressed="true"], .ordbtn[data-active="true"] { animation: none; }
  }
  .ordbtn:disabled { opacity: 0.5; cursor: default; }

  /* Card action buttons (hide / show / pick). */
  .ordhide { transition: opacity 0.15s ease, background 0.15s ease; }
  .ordhide:hover:not(:disabled) { opacity: 1 !important; background: transparent; }
  .ordhover { transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease; }
  .ordhover:hover:not(:disabled) { opacity: 1 !important; }

  /* Group accordion header — transparent; hover only underlines. */
  .ordgroup-head { transition: background 0.15s ease; }
  .ordgroup-head:hover { background: transparent !important; }
  .ordgroup-head:hover .ordgroup-label {
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 2px;
    animation: ordShake .28s ease-in-out;
  }
  .ordgroup-head:focus-visible { outline: 2px solid var(--border-light); outline-offset: -3px; }
`;

/** Small outlined button: Back / Save / Reset / custom actions. */
export const orderButtonStyle = ({ fontFamily, primary = false, disabled = false } = {}) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "8px 14px",
  fontSize: "var(--font-size-sm-plus)",
  fontFamily,
  // `primary` only earns extra weight now — never a black fill.
  fontWeight: primary ? 700 : 500,
  color: "var(--color-fg)",
  background: "transparent",
  border: "1px solid var(--border-light)",
  borderRadius: 8,
  cursor: disabled ? "default" : "pointer",
  opacity: disabled ? 0.6 : 1,
  whiteSpace: "nowrap",
});

/**
 * Order-type chip. Everything stays white; the SELECTED one is just bolder and
 * underlined (no black fill / no heavy inset bar).
 */
export const orderChipStyle = ({ fontFamily, active = false } = {}) => ({
  display: "inline-flex",
  alignItems: "center",
  padding: "7px 12px",
  fontFamily,
  fontSize: "var(--font-size-sm-plus)",
  fontWeight: active ? 800 : 500,
  color: active ? "var(--color-fg)" : "var(--color-fg))",
  background: "transparent",
  border: `1px solid ${active ? "var(--border-light)" : "var(--border-light))"}`,
  borderRadius: 8,
  cursor: "pointer",
  textDecoration: active ? "underline" : "none",
  textDecorationThickness: 2,
  textUnderlineOffset: 3,
  whiteSpace: "nowrap",
});

/** Bold, underlined, black header label — `PAGE NAME ─ ACTIVE ORDER`. */
export const orderHeaderLabelStyle = ({ fontFamily } = {}) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 9,
  flexWrap: "wrap",
  fontFamily,
  fontSize: "var(--font-size-sm-plus)",
  fontWeight: 800,
  letterSpacing: 1.8,
  textTransform: "uppercase",
  color: "var(--color-fg)",
  textDecoration: "underline",
  textDecorationThickness: 2,
  textUnderlineOffset: 5,
});

/** The small dash between the page name and the active order in the label. */
export const orderLabelDividerStyle = {
  display: "inline-block",
  width: 16,
  height: 1,
  background: "var(--fg-45)",
};

/** Grey explanatory line under the header label. */
export const orderSubtitleStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-fine)",
  lineHeight: 1.65,
  color: "var(--color-fg))",
  marginTop: 10,
  maxWidth: 900,
});

/** Dashed rule that separates the header from the content. */
export const orderSeparatorStyle = {
  borderTop: "1px dashed var(--border-light))",
  marginTop: 20,
};

/** Dashed rule right under the Back button — it gets its own band at the top. */
export const orderBackSeparatorStyle = {
  borderTop: "1px dashed var(--border-light))",
  marginTop: 14,
};

/** Sticky toolbar holding the order switcher + actions. */
export const orderToolbarStyle = {
  position: "sticky",
  top: 70,
  zIndex: 40,
  background: "transparent",
  padding: "14px 0 12px",
  display: "flex",
  alignItems: "center",
  gap: 14,
  flexWrap: "wrap",
  borderBottom: "1px solid var(--border-light))",
  marginBottom: 20,
};

/** Dimmed uppercase "ORDER BY" prefix. */
export const orderByLabelStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-xs)",
  fontWeight: 700,
  letterSpacing: 1.4,
  textTransform: "uppercase",
  opacity: 0.45,
});

/** Save / Reset feedback line. */
export const orderNoticeStyle = ({ fontFamily, type } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-sm)",
  color: type === "ok" ? "var(--color-success)" : "var(--color-danger)",
});

/** Right-aligned slot inside the toolbar (view mode, size slider, …). */
export const orderToolbarRightStyle = {
  marginLeft: "auto",
  display: "inline-flex",
  alignItems: "center",
  gap: 12,
  flexWrap: "wrap",
};

/** Default page container (override via <OrderPageLayout containerStyle>). */
export const orderPageContainerStyle = { maxWidth: 1400, margin: "0 auto", padding: "24px 20px 80px" };

// ─────────────────────────────────────────────────────────────────────────────
//  Per-tab info panel (<OrderInfoNote>)
// ─────────────────────────────────────────────────────────────────────────────
/** Transparent box, hairline border — the explanatory panel under the order switcher. */
export const orderInfoBoxStyle = {
  border: "1px solid var(--border-light))",
  borderRadius: 12,
  background: "transparent",
  padding: "13px 18px 15px",
  marginBottom: 20,
};

/** ⓘ + panel title row. */
export const orderInfoHeaderStyle = ({ fontFamily } = {}) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,
  flexWrap: "wrap",
  fontFamily,
});

/** Bold uppercase panel title. */
export const orderInfoTitleStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-sm)",
  fontWeight: 800,
  letterSpacing: 1.6,
  textTransform: "uppercase",
});

/** Small outlined “where this order lives” chip. */
export const orderInfoTagStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-2xs)",
  fontWeight: 600,
  letterSpacing: 0.4,
  padding: "3px 8px",
  border: "1px solid var(--border-light))",
  borderRadius: 999,
  color: "var(--color-fg))",
  whiteSpace: "nowrap",
});

/** Grey section label inside the panel (HOW IT WORKS / WHERE IT SHOWS). */
export const orderInfoSectionLabelStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-2xs)",
  fontWeight: 700,
  letterSpacing: 1.3,
  textTransform: "uppercase",
  opacity: 0.45,
  marginBottom: 7,
});

/** Bullet list inside the panel. */
export const orderInfoListStyle = ({ fontFamily } = {}) => ({
  fontFamily,
  fontSize: "var(--font-size-sm)",
  lineHeight: 1.6,
  color: "var(--color-fg))",
  margin: 0,
  paddingLeft: 16,
});
