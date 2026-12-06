"use client";

/**
 * ManagerOrderPageLayout — the ONE flexible reorder layout for every schema.
 *
 * Fully CONFIG-DRIVEN: every block renders only when its prop is provided, so
 * each reorder page shows just the features it needs. Nothing is hard-coded to
 * a fixed design; a schema with no tabs / no grouping / no stats simply passes
 * those props and they disappear.
 *
 *   hero      ← eyebrow / heroTitle / lede / stats        (any, optional)
 *   tabs      ← orderKeys (+ labels / active / onChange)   (optional)
 *   actions   ← onSave / onReset / notice / right          (optional)
 *   groupBy   ← switcherExtra (chips)                       (optional)
 *   info      ← info node                                   (optional)
 *   sequence  ← sequenceTitle                               (optional)
 *   children  ← the groups / cards
 *
 * Styling: white, NO black fills; selected = underline; hover = underline +
 * bold + shake; card hover = bold hairline + shake (in ORDER_PAGE_CSS).
 */

import React from "react";
import {  RotateCcw, Save } from "lucide-react";
import { ORDER_PAGE_CSS, orderButtonStyle } from "@/components/order/orderPageStyles";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";

const txt = (e, isCn) => (e ? (isCn ? e.cn : e.en) : "");
const MRL_CSS = "\n.mrl{max-width:1360px;margin:0 auto;padding:24px 20px 80px;color:var(--color-fg);background:transparent}\n.mrl-back{margin-bottom:22px}\n.mrl-hero{display:grid;grid-template-columns:1fr auto;align-items:end;gap:48px;padding:24px 0 28px;border-bottom:1px solid var(--color-fg);margin-bottom:22px}\n.mrl-eyebrow{display:flex;gap:18px;flex-wrap:wrap;font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--fg-45);margin-bottom:18px}\n.mrl-h1{font-weight:300;font-size:clamp(44px,5.6vw,84px);line-height:.92;letter-spacing:-.045em;margin:0}\n.mrl-h1 em{font-style:normal;color:var(--border-light)}\n.mrl-lede{max-width:620px;margin-top:18px;color:var(--fg-45);line-height:1.65;font-size:14px}\n.mrl-stats{display:flex;gap:40px}\n.mrl-stat b{display:block;font-family:ui-monospace,Menlo,monospace;font-weight:400;font-size:34px;line-height:1}\n.mrl-stat span{display:block;margin-top:10px;font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--fg-45)}\n.mrl-sec{display:grid;grid-template-columns:auto auto 1fr auto;align-items:baseline;gap:20px;padding:34px 0 18px}\n.mrl-sec .n{font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--fg-45)}\n.mrl-sec h2{font-weight:300;font-size:34px;letter-spacing:-.04em;margin:0;line-height:1}\n.mrl-sec .gl{height:1px;background:var(--border-light);align-self:center}\n.mrl-toolbar{border:0;border-top:1px solid var(--border-light);border-bottom:1px solid var(--border-light);margin-bottom:16px;background:transparent}\n.mrl-tb1{display:grid;grid-template-columns:110px repeat(auto-fit,minmax(0,1fr));border-bottom:1px solid var(--border-light)}\n.mrl-lbl{display:flex;align-items:center;padding:0 18px;font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--fg-45)}\n.mrl-tab{text-align:left;padding:14px 18px 12px;display:flex;flex-direction:column;gap:7px;background:none;border-top:0;border-bottom:0;border-left:0}\n.mrl-tab:last-child{border-right:0}\n.mrl-tab .c{font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.14em;color:var(--border-light)}\n.mrl-tab .t{font-size:14px;color:var(--fg-45);white-space:nowrap}\n.mrl-tab:hover{animation:ordShake .28s ease-in-out}\n.mrl-tab:hover .t{color:var(--color-fg);font-weight:700}\n.mrl-tab.on .t{color:var(--color-fg);font-weight:700;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}\n.mrl-tab.on .c{color:var(--fg-45)}\n.mrl-tb2{display:flex;align-items:center;gap:16px;padding:12px 18px;flex-wrap:wrap}\n.mrl-tb2 .mrl-lbl{padding:0;border:0}\n.mrl-tb2 .mrl-right{margin-left:auto;display:inline-flex;align-items:center;gap:12px;flex-wrap:wrap}\n@media (max-width:900px){.mrl-hero{grid-template-columns:1fr;gap:20px}.mrl-tb1{grid-template-columns:1fr}.mrl-lbl{padding:10px 18px;border-right:0;border-bottom:1px solid var(--border-light)}}\n";

export default function ManagerOrderPageLayout({
  isCn = false,
  fontFamily,
  // back (show only if onBack)
  backLabel = { en: "Back", cn: "返回" },
  onBack,
  // hero (each optional)
  eyebrow = null,
  heroTitle = null,
  lede = null,
  stats = null,
  // order-by tabs (show only if orderKeys has items)
  orderByLabel = { en: "Order by", cn: "排序" },
  orderKeys = [],
  orderLabels = {},
  orderKey,
  onOrderKeyChange,
  // actions (show only the ones provided)
  notice = null,
  onSave,
  onReset,
  saving = false,
  saveLabel = { en: "Save order", cn: "保存排序" },
  savingLabel = { en: "Saving…", cn: "保存中…" },
  resetLabel = { en: "Reset", cn: "重置" },
  // slots
  switcherExtra = null,
  right = null,
  info = null,
  sequenceTitle = null,
  children,
}) {
  const hasTabs = Array.isArray(orderKeys) && orderKeys.length > 0;
  const hasActions = !!switcherExtra || !!onReset || !!onSave || !!right || !!notice;
  const hasToolbar = hasTabs || hasActions;
  const hasHero = !!eyebrow || !!heroTitle || (stats && stats.length);

  return (
    <div className="mrl">
      <style>{ORDER_PAGE_CSS}{MRL_CSS}</style>
      <ManagerTopBar onBack={onBack} backLabel={txt(backLabel, isCn)} />

      {hasHero ? (
        <header className="mrl-hero">
          <div>
            {eyebrow && eyebrow.length ? (
              <div className="mrl-eyebrow">
                {eyebrow.filter(Boolean).map((t, i) => <span key={i}>{t}</span>)}
              </div>
            ) : null}
            {heroTitle ? <h1 className="mrl-h1">{heroTitle}<em>.</em></h1> : null}
            {lede ? <p className="mrl-lede">{lede}</p> : null}
          </div>
          {stats && stats.length ? (
            <div className="mrl-stats">
              {stats.map((s, i) => <div className="mrl-stat" key={i}><b>{s.value}</b><span>{s.label}</span></div>)}
            </div>
          ) : null}
        </header>
      ) : null}

      {sequenceTitle ? (
        <div className="mrl-sec">
          <span className="n">02</span>
          <h2>{sequenceTitle}</h2>
          <span className="gl" />
          <span />
        </div>
      ) : null}

      {hasToolbar ? (
        <div className="mrl-toolbar">
          {hasTabs ? (
            <div className="mrl-tb1">
              <span className="mrl-lbl">{txt(orderByLabel, isCn)}</span>
              {orderKeys.map((k) => (
                <button key={k} type="button" className={"mrl-tab" + (k === orderKey ? " on" : "")} onClick={() => onOrderKeyChange?.(k)}>
                  <span className="c">{txt(orderLabels[k], isCn) || k}</span>
                  <span className="t">{txt(orderLabels[k], isCn) || k}</span>
                </button>
              ))}
            </div>
          ) : null}
          {hasActions ? (
            <div className="mrl-tb2">
              {switcherExtra}
              {onReset ? (
                <button type="button" className="ordbtn" style={orderButtonStyle({ fontFamily, disabled: saving })} onClick={onReset} disabled={saving}>
                  <RotateCcw size={14} /> {txt(resetLabel, isCn)}
                </button>
              ) : null}
              {onSave ? (
                <button type="button" className="ordbtn" style={orderButtonStyle({ fontFamily, primary: true, disabled: saving })} onClick={onSave} disabled={saving}>
                  <Save size={14} /> {saving ? txt(savingLabel, isCn) : txt(saveLabel, isCn)}
                </button>
              ) : null}
              {notice ? <span style={{ fontFamily, fontSize: 12, color: notice.type === "ok" ? "var(--color-success, green)" : "var(--color-danger, crimson)" }}>{notice.text}</span> : null}
              {right ? <span className="mrl-right">{right}</span> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {info}

      {children}
    </div>
  );
}
