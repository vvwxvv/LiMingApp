"use client";

/**
 * ManagerTypographyPageComponent — /manager/typography
 *
 * A plain-language panel for the site's type: pick the family per language,
 * then set the size of each named part. Every row says WHERE that part is, and
 * draws a live sample at the chosen size — so "which part am I changing" is a
 * thing you can see, not a key you have to guess.
 *
 * Saved into the Meta document (`typography`), read everywhere through
 * <TypographyProvider> / useTypeRole().
 */

import React, { useContext, useMemo, useState } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import useSiteMeta from "@/hooks/useSiteMeta";
import useFont from "@/hooks/useFont";
import {
  DEFAULT_TYPOGRAPHY,
  FONT_CHOICES,
  customFontChoices,
  TYPE_SCOPES,
  groupsOf,
  rolesOf,
  normalizeTypography,
  resolveFontFamily,
} from "@/lib/typography";

const T = (isCn, en, cn) => (isCn ? cn : en);

const PAGE = { MAX_WIDTH: 1000, PX_DESKTOP: 40, PX_MOBILE: 18 };

const SAMPLE = {
  en: "Gallery — Selected Works, 2025",
  cn: "画廊 —— 作品精选，2025",
};

function NumberField({ value, onChange, min, max, step = 1, suffix, label }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6,
      border: "1px solid var(--hairline-mid)",
      padding: "4px 8px", minWidth: 92 }}>
      <input
        type="number"
        aria-label={label || suffix || "Value"}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: 52, border: "none", outline: "none", background: "transparent",
          color: "var(--color-fg)", fontFamily: "inherit", fontSize: "var(--font-size-fine)", textAlign: "right" }}
      />
      <span style={{ fontSize: "var(--font-size-3xs)", letterSpacing: ".08em", opacity: 0.5, color: "var(--color-fg)" }}>{suffix}</span>
    </span>
  );
}

export default function ManagerTypographyPageComponent() {
  const { isCn } = useContext(LanguageContext);
  const { isMobile } = useContext(DeviceContext);
  const { fontFamily: uiFont } = useFont();
  const { meta, loading, save, saving } = useSiteMeta({ pageLoad: false });

  const [draft, setDraft] = useState(DEFAULT_TYPOGRAPHY);
  const [prevMeta, setPrevMeta] = useState(meta);
  const [status, setStatus] = useState("");
  const [scope, setScope] = useState("site");
  const [customName, setCustomName] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  // Load draft from meta when it changes (adjust during render).
  if (prevMeta !== meta) {
    setPrevMeta(meta);
    if (meta) setDraft(normalizeTypography(meta.typography));
  }

  const hair = "var(--hairline)";
  const dim = "var(--fg-55)";

  const setFamily = (lang, key) =>
    setDraft((d) => ({ ...d, [scope]: { ...d[scope], families: { ...d[scope].families, [lang]: key } } }));
  const setRole = (role, patch) =>
    setDraft((d) => ({ ...d, [scope]: { ...d[scope], roles: { ...d[scope].roles, [role]: { ...d[scope].roles[role], ...patch } } } }));

  const allChoices = [...FONT_CHOICES, ...(scope === "site" ? customFontChoices(draft.customFonts || []) : [])];
  const addCustomFont = () => {
    const name = customName.trim();
    const url = customUrl.trim();
    if (!name || !url) return;
    setDraft((d) => ({ ...d, customFonts: [...(d.customFonts || []), { name, url }] }));
    setCustomName("");
    setCustomUrl("");
  };
  const removeCustomFont = (name) =>
    setDraft((d) => ({ ...d, customFonts: (d.customFonts || []).filter((f) => f.name !== name) }));

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(normalizeTypography(meta?.typography)),
    [draft, meta]
  );

  const handleSave = async () => {
    setStatus("");
    try {
      await save({ typography: normalizeTypography(draft) });
      setStatus(T(isCn, "Saved.", "已保存。"));
    } catch (err) {
      setStatus(T(isCn, `Save failed: ${err.message}`, `保存失败：${err.message}`));
    }
  };

  const resetAll = () => {
    setDraft(DEFAULT_TYPOGRAPHY);
    setStatus(T(isCn, "Reset to the shipped values — press Save to apply.", "已恢复默认值，按保存生效。"));
  };

  const familySample = (key) =>
    `"${allChoices.find((f) => f.key === key)?.label[isCn ? "cn" : "en"] || key}" · ${SAMPLE[isCn ? "cn" : "en"]}`;

  const row = (role) => {
    const value = draft[scope].roles[role.key] || { size: role.size, lineHeight: role.lineHeight };
    const family = resolveFontFamily(role.key, isCn ? "zh" : "en", draft[scope].families, scope);
    return (
      <div key={role.key} style={{ display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr 210px",
        gap: isMobile ? 10 : 20, alignItems: "center", padding: "14px 0", borderTop: `1px solid ${hair}` }}>
        <div>
          <div style={{ fontSize: "var(--font-size-fine)", color: "var(--color-fg)" }}>{role.label[isCn ? "cn" : "en"]}</div>
          <div style={{ fontSize: "var(--font-size-xs)", color: dim, marginTop: 3 }}>{role.where[isCn ? "cn" : "en"]}</div>
        </div>

        <div style={{ fontFamily: family, fontSize: value.size, lineHeight: value.lineHeight,
          color: "var(--color-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {SAMPLE[isCn ? "cn" : "en"]}
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: isMobile ? "flex-start" : "flex-end" }}>
          <NumberField value={value.size} min={8} max={160} suffix="px" label={isCn ? "字号" : "Font size"}
            onChange={(v) => setRole(role.key, { size: Number(v) })} />
          <NumberField value={value.lineHeight} min={0.9} max={3} step={0.05} suffix="lh" label={isCn ? "行高" : "Line height"}
            onChange={(v) => setRole(role.key, { lineHeight: Number(v) })} />
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: PAGE.MAX_WIDTH, margin: "0 auto",
      padding: `${isMobile ? 24 : 36}px ${isMobile ? PAGE.PX_MOBILE : PAGE.PX_DESKTOP}px 140px`,
      color: "var(--color-fg)", fontFamily: uiFont }}>
      {/* header */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end",
        justifyContent: "space-between", gap: 16, marginBottom: 26 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-xl-plus)", fontWeight: 400, letterSpacing: ".01em" }}>
            {T(isCn, "Typography", "字体设置")}
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "var(--font-size-sm)", color: dim }}>
            {T(isCn,
              "Pick the typeface for each language, then the size of each part. Every row says where it appears.",
              "为每种语言选字体，再设置每个部分的大小。每一行都写明它出现在哪里。")}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {status && <span style={{ fontSize: "var(--font-size-xs)", color: dim }}>{status}</span>}
          <button type="button" onClick={resetAll} disabled={saving}
            style={{ background: "transparent", color: "var(--color-fg)", border: `1px solid ${hair}`,
              padding: "9px 14px", fontSize: "var(--font-size-xs)", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer" }}>
            {T(isCn, "Reset", "重置")}
          </button>
          <button type="button" onClick={handleSave} disabled={saving || !dirty}
            style={{ background: saving || !dirty ? "transparent" : "var(--color-fg)",
              color: saving || !dirty ? dim : "var(--color-bg)",
              border: `1px solid ${saving || !dirty ? hair : "var(--color-fg)"}`,
              padding: "9px 18px", fontSize: "var(--font-size-xs)", letterSpacing: ".14em", textTransform: "uppercase",
              cursor: saving || !dirty ? "default" : "pointer" }}>
            {saving ? T(isCn, "Saving…", "保存中…") : T(isCn, "Save", "保存")}
          </button>
        </div>
      </div>

      {loading && <p style={{ fontSize: "var(--font-size-sm)", color: dim }}>{T(isCn, "Loading…", "加载中…")}</p>}

      {/* scope toggle */}
      <div style={{ display: "flex", gap: 8, marginBottom: 26 }}>
        {TYPE_SCOPES.map((s) => (
          <button key={s.key} type="button" onClick={() => setScope(s.key)}
            style={{ background: scope === s.key ? "var(--color-fg)" : "transparent",
              color: scope === s.key ? "var(--color-bg)" : "var(--color-fg)",
              border: "1px solid var(--hairline)", padding: "8px 16px",
              fontSize: "var(--font-size-xs)", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer" }}>
            {s.label[isCn ? "cn" : "en"]}
          </button>
        ))}
      </div>

      {/* families */}
      <section style={{ borderTop: `1px solid ${hair}`, paddingTop: 18, marginBottom: 34 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: "var(--font-size-fine)", letterSpacing: ".12em", textTransform: "uppercase" }}>
          {T(isCn, "Font family", "字体")}
        </h2>
        <p style={{ margin: "0 0 14px", fontSize: "var(--font-size-xs)", color: dim }}>
          {T(isCn, "One typeface per language. It applies to the whole site.", "每种语言一个字体，全站生效。")}
        </p>
        {["zh", "en"].map((lang) => (
          <div key={lang} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "120px 220px 1fr",
            gap: 14, alignItems: "center", padding: "10px 0", borderTop: `1px solid ${hair}` }}>
            <span style={{ fontSize: "var(--font-size-sm)", color: dim }}>{lang === "zh" ? T(isCn, "Chinese", "中文") : T(isCn, "English", "英文")}</span>
            <select value={draft[scope].families[lang]} onChange={(e) => setFamily(lang, e.target.value)}
              style={{ background: "transparent", color: "var(--color-fg)", border: `1px solid ${hair}`,
                padding: "8px 10px", fontSize: "var(--font-size-sm)", fontFamily: "inherit" }}>
              {allChoices.map((f) => (
                <option key={f.key} value={f.key} style={{ color: "var(--color-fg)" }}>
                  {`${f.label[isCn ? "cn" : "en"]} · ${f.kind[isCn ? "cn" : "en"]}`}
                </option>
              ))}
            </select>
            <span style={{ fontFamily: resolveFontFamily("body", lang, draft[scope].families, scope), fontSize: "var(--font-size-lg)",
              color: "var(--color-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {familySample(draft[scope].families[lang])}
            </span>
          </div>
        ))}
      </section>

      {scope === "site" && (
      <section style={{ borderTop: `1px solid ${hair}`, paddingTop: 18, marginBottom: 34 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: "var(--font-size-fine)", letterSpacing: ".12em", textTransform: "uppercase" }}>
          {T(isCn, "Custom fonts", "自定义字体")}
        </h2>
        <p style={{ margin: "0 0 12px", fontSize: "var(--font-size-xs)", color: dim }}>
          {T(isCn,
            "Add a font by URL (a file in /public/fonts, or any hosted .ttf/.otf/.woff2). It becomes selectable above.",
            "按 URL 添加字体（/public/fonts 里的文件，或任意托管的 .ttf/.otf/.woff2）。添加后即可在上面选择。")}
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder={T(isCn, "Font name", "字体名称")}
            style={{ background: "transparent", color: "var(--color-fg)", border: `1px solid ${hair}`, padding: "8px 10px", fontSize: "var(--font-size-sm)", fontFamily: "inherit", flex: 1, minWidth: 140 }} />
          <input value={customUrl} onChange={(e) => setCustomUrl(e.target.value)} placeholder="/fonts/MyFont.ttf  or  https://…"
            style={{ background: "transparent", color: "var(--color-fg)", border: `1px solid ${hair}`, padding: "8px 10px", fontSize: "var(--font-size-sm)", fontFamily: "inherit", flex: 2, minWidth: 220 }} />
          <button type="button" onClick={addCustomFont}
            style={{ background: "var(--color-fg)", color: "var(--color-bg)", border: "1px solid var(--color-fg)", padding: "9px 16px", fontSize: "var(--font-size-xs)", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer" }}>
            {T(isCn, "Add", "添加")}
          </button>
        </div>
        {(draft.customFonts || []).length > 0 && (
          <div style={{ marginTop: 12 }}>
            {(draft.customFonts || []).map((f) => (
              <div key={f.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderTop: `1px solid ${hair}` }}>
                <span style={{ fontSize: "var(--font-size-sm)", fontFamily: '"' + f.name + '"', color: "var(--color-fg)" }}>{f.name}</span>
                <span style={{ fontSize: "var(--font-size-xs)", color: dim, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.url}</span>
                <button type="button" onClick={() => removeCustomFont(f.name)} style={{ background: "transparent", color: "var(--color-fg)", border: `1px solid ${hair}`, padding: "4px 10px", fontSize: "var(--font-size-xs)", cursor: "pointer" }}>
                  {T(isCn, "Remove", "删除")}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {/* sizes */}
      <section>
        <h2 style={{ margin: "0 0 4px", fontSize: "var(--font-size-fine)", letterSpacing: ".12em", textTransform: "uppercase" }}>
          {T(isCn, "Sizes", "字号")}
        </h2>
        <p style={{ margin: "0 0 8px", fontSize: "var(--font-size-xs)", color: dim }}>
          {T(isCn, "Left box = font size (px). Right box = line height (× the size).",
            "左框 = 字号（px），右框 = 行高（字号倍数）。")}
        </p>
        {groupsOf(scope).map((group) => (
          <div key={group.key} style={{ marginTop: 26 }}>
            <h3 style={{ margin: "0 0 6px", fontSize: "var(--font-size-xs)", letterSpacing: ".18em",
              textTransform: "uppercase", color: dim }}>{group.label[isCn ? "cn" : "en"]}</h3>
            {rolesOf(scope).filter((r) => r.group === group.key).map(row)}
          </div>
        ))}
      </section>
    </div>
  );
}
