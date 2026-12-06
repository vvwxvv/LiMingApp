"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { usePathname } from "next/navigation";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";
import { loadAllFormSettings, saveFormSettings } from "@/modules/manager/components/forms/settings/FormSettingsContext";

const FORM_SETTINGS_CSS = "/* ===== formSettings.css ===== */\n/* Form Settings — editorial skin (no MUI). Namespaced under .fss. */\n.fss {       --pad:48px; }\n.fss .cap { font-family:var(--font-mono, monospace); font-size:10px; letter-spacing:.18em; text-transform:uppercase; }\n.fss .mute { color:var(--mute); }\n.fss mark { background:var(--ink); color:var(--paper); padding:0 2px; }\n\n.fss .page { max-width:1680px; margin:0 auto; padding:0 var(--pad) 160px; }\n.fss .head { display:grid; grid-template-columns:1fr auto; align-items:end; gap:48px; padding:80px 0 36px; border-bottom:1px solid var(--ink); }\n.fss .eyebrow { color:var(--mute); margin-bottom:22px; display:flex; gap:18px; }\n.fss h1 { font-weight:300; font-size:clamp(48px,6.4vw,96px); line-height:.92; letter-spacing:-.045em; }\n.fss h1 em { font-style:normal; color:var(--soft); }\n.fss .lede { margin-top:24px; max-width:640px; line-height:1.75; color:#555; }\n.fss .stats { display:flex; gap:48px; }\n.fss .stat b { display:block; font-family:var(--font-mono, monospace); font-weight:400; font-size:34px; letter-spacing:-.02em; line-height:1; }\n.fss .stat span { display:block; margin-top:10px; color:var(--mute); }\n\n.fss .btn { font-family:var(--font-mono, monospace); font-size:10.5px; letter-spacing:.16em; text-transform:uppercase; padding:11px 18px; border:1px solid transparent; transition:.2s; white-space:nowrap; background:none; color:var(--ink); cursor:pointer; }\n.fss .btn:hover { background:none; color:var(--ink); text-decoration:underline; text-underline-offset:3px; border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\n.fss .btn.ghost { border-color:transparent; }\n.fss .btn.ghost:hover {text-decoration:underline;text-underline-offset:3px; border-color:transparent; background:none; color:var(--ink); font-weight:700;animation:mgr-shake .28s ease-in-out;}\n.fss .btn.solid { background:transparent; color:var(--ink); border-color:transparent; }\n.fss .btn.solid:hover, .fss .btn.solid:active { background:transparent; color:var(--ink); text-decoration:underline; text-underline-offset:3px; border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\n.fss .btn:disabled { opacity:.25; pointer-events:none; }\n\n.fss .layout { display:grid; grid-template-columns:240px minmax(0,1fr) 340px; gap:48px; padding-top:40px; align-items:start; }\n\n.fss .aside { position:sticky; top:24px; }\n.fss .aside .t { color:var(--mute); padding-bottom:14px; border-bottom:1px solid var(--ink); display:flex; justify-content:space-between; }\n.fss .fitem { width:100%; display:grid; grid-template-columns:30px 1fr auto; align-items:baseline; gap:4px 8px; padding:14px 0; border-bottom:1px solid var(--line); text-align:left; position:relative; transition:.2s; background:none; border-top:0; border-left:0; border-right:0; color:var(--ink); cursor:pointer; }\n.fss .fitem .no { color:var(--soft); }\n.fss .fitem .nm { font-size:15px; letter-spacing:-.01em; }\n.fss .fitem .sub { grid-column:2/4; color:var(--mute); }\n.fss .fitem .dot { width:6px; height:6px; border-radius:50%; background:var(--ink); opacity:0; align-self:center; }\n.fss .fitem.dirty .dot { opacity:1; }\n.fss .fitem:hover .nm { text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; }\n.fss .fitem.on { padding-left:14px; }\n.fss .fitem.on::before { content:\"\"; position:absolute; left:0; top:-1px; bottom:-1px; width:2px; background:var(--ink); }\n.fss .fitem.on .nm { font-weight:500; }\n.fss .fitem.on .no { color:var(--ink); }\n\n.fss .ftitle { display:flex; align-items:baseline; gap:18px; padding-bottom:22px; }\n.fss .ftitle h2 { font-weight:300; font-size:56px; letter-spacing:-.045em; line-height:1; }\n.fss .badge { border:1px solid var(--ink); padding:4px 8px; }\n\n.fss .toolbar { position:sticky; top:0; z-index:20; background:var(--paper); border-top:1px solid var(--ink); border-bottom:1px solid var(--ink); display:grid; grid-template-columns:1fr auto auto; }\n.fss .cell { padding:12px 16px; border-right:1px solid var(--line); display:flex; flex-direction:column; gap:6px; justify-content:center; min-width:0; }\n.fss .cell:first-child { padding-left:0; }\n.fss .cell:last-child { border-right:0; padding-right:0; }\n.fss .cell label { color:var(--mute); }\n.fss .search { position:relative; }\n.fss .search input { border:0; outline:0; background:none; font-size:18px; font-weight:300; width:100%; padding-right:40px; }\n.fss .search input::placeholder { color:var(--soft); }\n.fss .kbd { position:absolute; right:16px; bottom:14px; font-family:var(--font-mono, monospace); font-size:10px; border:1px solid var(--line); padding:1px 6px; color:var(--mute); }\n.fss .coreCell { flex-direction:row; align-items:center; gap:16px; max-width:360px; }\n.fss .coreCell .txt b { display:block; font-weight:500; font-size:13px; }\n.fss .coreCell .txt span { display:block; font-size:12px; color:var(--mute); margin-top:3px; line-height:1.4; }\n.fss .acts { flex-direction:row; align-items:center; gap:6px; }\n\n.fss .sw { width:36px; height:18px; border:1px solid var(--ink); position:relative; flex:none; transition:background .2s; background:none; padding:0; cursor:pointer; }\n.fss .sw::after { content:\"\"; position:absolute; top:2px; left:2px; width:12px; height:12px; background:var(--ink); transition:left .2s cubic-bezier(.2,.8,.2,1),background .2s; }\n/* Switches read as outline + sliding dot: no filled black control. */\n.fss .sw.on { background:var(--paper); }\n.fss .sw.on::after { left:20px; background:var(--ink); }\n.fss .sw:disabled { opacity:.2; cursor:not-allowed; }\n\n.fss .sec { border-bottom:1px solid var(--line); }\n.fss .shead { display:grid; grid-template-columns:auto 1fr auto auto auto; align-items:center; gap:18px; padding:40px 0 18px; }\n.fss .stog { display:flex; align-items:baseline; gap:16px; text-align:left; background:none; border:0; cursor:pointer; color:var(--ink); }\n.fss .sno { color:var(--soft); }\n.fss .sname { font-weight:300; font-size:32px; letter-spacing:-.035em; line-height:1; text-transform:capitalize; }\n.fss .stog:hover .sname { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:7px; }\n.fss .smeta { color:var(--mute); }\n.fss .gline { height:1px; background:var(--line); }\n.fss .blk { display:flex; align-items:center; gap:10px; color:var(--mute); }\n.fss .gplus { width:14px; height:14px; position:relative; background:none; border:0; cursor:pointer; }\n.fss .gplus::before,.fss .gplus::after { content:\"\"; position:absolute; left:0; top:50%; width:14px; height:1px; background:var(--ink); transition:.3s; }\n.fss .gplus::after { transform:rotate(90deg); }\n.fss .sec.open .gplus::after { transform:rotate(0); }\n.fss .sbody { display:none; padding-bottom:36px; }\n.fss .sec.open .sbody { display:block; }\n.fss .sec.off .rows { opacity:.35; }\n.fss .offnote { border:1px dashed var(--soft); padding:12px 16px; margin-bottom:14px; color:var(--mute); }\n\n.fss .cols,.fss .row { display:grid; grid-template-columns:minmax(0,1fr) 120px 76px 76px 76px; align-items:center; }\n.fss .cols { border-top:1px solid var(--ink); border-bottom:1px solid var(--line); padding:10px 0; color:var(--mute); }\n.fss .cols button { color:var(--mute); text-align:left; display:flex; gap:6px; align-items:center; background:none; border:0; cursor:pointer; }\n.fss .cols button:hover { color:var(--ink); }\n.fss .cols button::after { content:\"⇅\"; font-size:11px; opacity:0; transition:.2s; }\n.fss .cols button:hover::after { opacity:1; }\n.fss .row { padding:14px 0; border-bottom:1px solid var(--line); transition:background .2s; }\n.fss .row:hover { background:var(--wash); }\n.fss .row .fl b { display:block; font-weight:500; font-size:16px; letter-spacing:-.01em; }\n.fss .row .fl span { display:block; margin-top:5px; font-family:var(--font-mono, monospace); font-size:11px; color:var(--mute); }\n.fss .row .tag { justify-self:start; border:1px solid var(--line); padding:3px 7px; color:var(--mute); }\n.fss .row.hid .fl b { color:var(--soft); text-decoration:line-through; text-decoration-thickness:1px; }\n.fss .row .flags { display:inline-flex; gap:6px; margin-left:10px; vertical-align:middle; }\n.fss .row .flags i { font-style:normal; font-family:var(--font-mono, monospace); font-size:9px; letter-spacing:.14em; border:1px solid var(--ink); padding:1px 5px; }\n.fss .nofield { padding:22px 0; color:var(--mute); border-top:1px solid var(--line); display:flex; gap:14px; align-items:baseline; }\n.fss .foot-note { margin-top:28px; color:var(--mute); line-height:1.8; font-size:12px; }\n.fss .empty-state { padding:100px 0; text-align:center; color:var(--mute); }\n.fss .empty-state b { display:block; font-weight:300; font-size:36px; color:var(--ink); letter-spacing:-.03em; margin-bottom:12px; }\n\n.fss .pv { position:sticky; top:24px; border:1px solid var(--ink); max-height:calc(100vh - 48px); display:flex; flex-direction:column; }\n.fss .pv-h { display:flex; justify-content:space-between; align-items:center; padding:14px 18px; border-bottom:1px solid var(--ink); }\n.fss .pv-b { overflow:auto; padding:22px 18px 8px; flex:1; }\n.fss .pv-b h3 { font-weight:300; font-size:26px; letter-spacing:-.03em; margin-bottom:22px; }\n.fss .pv-s { margin-bottom:24px; }\n.fss .pv-s>.cap { display:block; color:var(--mute); margin-bottom:12px; padding-bottom:6px; border-bottom:1px solid var(--line); }\n.fss .pv-f { margin-bottom:14px; }\n.fss .pv-f label { display:block; font-size:11px; color:var(--mute); margin-bottom:6px; }\n.fss .pv-f i { display:block; height:1px; background:var(--soft); margin-top:16px; }\n.fss .pv-f.tall i { height:44px; background:none; border:1px solid var(--line); }\n.fss .pv-f.img i { height:64px; background:repeating-linear-gradient(135deg,transparent 0 7px,rgba(0,0,0,.05) 7px 8px); border:1px solid var(--line); }\n.fss .pv-f.lang i { height:auto; background:none; margin-top:0; display:flex; gap:6px; }\n.fss .pv-f.lang i span { border:1px solid var(--ink); padding:3px 8px; font-family:var(--font-mono, monospace); font-size:10px; }\n.fss .pv-f.lang i span+span { border-color:var(--line); color:var(--mute); }\n.fss .pv-arr { border:1px dashed var(--soft); padding:10px; text-align:center; color:var(--mute); }\n.fss .pv-more { width:100%; display:flex; justify-content:space-between; padding:12px 0; border-top:1px solid var(--ink); border-bottom:1px solid var(--line); margin:4px 0 20px; background:none; color:var(--ink); cursor:pointer; }\n.fss .pv-more+div { display:none; }\n.fss .pv-more.open+div { display:block; }\n.fss .pv-f-foot { display:flex; justify-content:space-between; align-items:center; padding:14px 18px; border-top:1px solid var(--line); }\n.fss .pv-none { color:var(--mute); padding:30px 0; text-align:center; }\n\n.fss .dock { position:fixed; left:50%; bottom:28px; transform:translate(-50%,160%); background:var(--ink); color:var(--paper); display:flex; align-items:center; gap:28px; padding:14px 16px 14px 24px; transition:transform .35s cubic-bezier(.2,.8,.2,1); z-index:40; }\n.fss .dock.show { transform:translate(-50%,0); }\n.fss .dock .btn { border-color:transparent; color:var(--paper); }\n.fss .dock .btn:hover {text-decoration:underline;text-underline-offset:3px; background:var(--paper); color:var(--ink); border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\n.fss .dock .btn.ghost { border-color:transparent; }\n.fss .toast { position:fixed; left:28px; bottom:28px; border:1px solid var(--ink); background:var(--paper); padding:14px 20px; opacity:0; transform:translateY(10px); transition:.3s; z-index:80; pointer-events:none; }\n.fss .toast.show { opacity:1; transform:none; }\n\n@media (max-width:1320px){ .fss .layout{grid-template-columns:220px minmax(0,1fr)} .fss .pv{grid-column:2;position:static;max-height:none} }\n@media (max-width:1100px){ .fss { --pad:28px } .fss .toolbar{grid-template-columns:1fr} .fss .cell{border-right:0;border-bottom:1px solid var(--line);padding-left:0;padding-right:0} .fss .cell:last-child{border-bottom:0} .fss .coreCell{max-width:none;justify-content:space-between} }\n@media (max-width:860px){ .fss { --pad:18px } .fss .head{grid-template-columns:1fr} .fss .stats{gap:28px} .fss .layout{grid-template-columns:1fr;gap:28px} .fss .aside{position:static} .fss .aside nav{display:flex;overflow-x:auto;gap:0} .fss .fitem{flex:none;width:auto;min-width:150px;padding:12px 16px;border-right:1px solid var(--line)} .fss .fitem.on{padding-left:16px} .fss .pv{grid-column:1} .fss .cols,.fss .row{grid-template-columns:minmax(0,1fr) 56px 56px 56px} .fss .cols>:nth-child(2),.fss .row .tag{display:none} .fss .shead{grid-template-columns:1fr auto auto} .fss .shead .gline{display:none} }";

const T = (isCn, en, cn) => (isCn ? cn : en);
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));

function hl(text, q) {
  if (!q) return esc(text);
  const t = esc(text), ql = q.toLowerCase();
  let out = "", i = 0;
  for (;;) {
    const idx = t.toLowerCase().indexOf(ql, i);
    if (idx < 0) { out += t.slice(i); break; }
    out += t.slice(i, idx) + "<mark>" + t.slice(idx, idx + q.length) + "</mark>";
    i = idx + q.length;
  }
  return out;
}

function Switch({ on, disabled, label, onChange }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={"sw" + (on ? " on" : "")} disabled={disabled} onClick={onChange} />;
}

export default function ManagerFormSettingsLayout() {
  const { isCn } = React.useContext(LanguageContext);
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState({});
  const [drafts, setDrafts] = useState({});
  const [activeKey, setActiveKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(new Set());
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const pathname = usePathname() || "";
  const { meta } = useSiteMeta();
  const sections = getManagerSections(isCn, meta?.menu);
  const toastTimer = useRef(null);

  const say = (m) => { setToast(m); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2200); };

  const load = useCallback(async () => {
    setLoading(true);
    const map = await loadAllFormSettings(true);
    const keys = Object.keys(map || {}).sort();
    setForms(map || {});
    setDrafts(Object.fromEntries(Object.entries(map || {}).map(([k, doc]) => [k, { sections: { ...(doc?.sections || {}) }, fields: { ...(doc?.fields || {}) }, layout: { ...(doc?.layout || {}) } }])));
    setActiveKey((prev) => (keys.includes(prev) ? prev : keys[0] || null));
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- load settings
  useEffect(() => { load(); }, [load]);

  const keys = useMemo(() => Object.keys(forms).sort(), [forms]);
  const doc = forms[activeKey];
  const draft = drafts[activeKey] || { sections: {}, fields: {}, layout: {} };
  const discovered = doc?.discovered?.sections || [];

  const sectionOn = (s) => (draft.sections[s.key] || {}).visible !== false;
  const fieldCfg = (f) => draft.fields[f.name] || {};
  const fieldShow = (f) => fieldCfg(f).visible !== false;
  const fieldReq = (f) => fieldCfg(f).required === true;
  const fieldCore = (f) => fieldCfg(f).essential === true;
  const coreFirst = draft.layout?.coreFirst === true;

  const diffCount = useCallback((k) => {
    const base = forms[k]; const d = drafts[k];
    if (!d) return 0;
    let c = ((d.layout?.coreFirst ?? false) !== (base?.layout?.coreFirst ?? false)) ? 1 : 0;
    const bs = base?.sections || {};
    for (const [key, v] of Object.entries(d.sections || {})) if ((v?.visible !== false) !== (bs[key]?.visible !== false)) c++;
    const bf = base?.fields || {};
    for (const [name, v] of Object.entries(d.fields || {})) {
      const b = bf[name] || {};
      for (const p of ["visible", "required", "essential"]) if ((v?.[p] === true) !== (b?.[p] === true)) c++;
    }
    return c;
  }, [forms, drafts]);

  const dirtyKeys = useMemo(() => keys.filter((k) => diffCount(k) > 0), [keys, diffCount]);
  const totalDirty = dirtyKeys.reduce((a, k) => a + diffCount(k), 0);

  const patchDraft = (updater) => setDrafts((prev) => ({ ...prev, [activeKey]: updater(prev[activeKey] || { sections: {}, fields: {}, layout: {} }) }));

  const setSection = (key, patch) => patchDraft((d) => {
    const sections = { ...d.sections };
    if (patch.visible === false) {
      const sec = discovered.find((s) => s.key === key);
      const fields = { ...d.fields };
      for (const f of sec?.fields || []) if (fields[f.name]?.required) fields[f.name] = { ...fields[f.name], required: false };
      return { ...d, sections: { ...sections, [key]: { ...sections[key], ...patch } }, fields };
    }
    return { ...d, sections: { ...sections, [key]: { ...sections[key], ...patch } } };
  });

  const setField = (name, patch) => patchDraft((d) => ({ ...d, fields: { ...d.fields, [name]: { ...(d.fields[name] || {}), ...patch } } }));

  const setFlag = (f, p, v) => {
    if (p === "show" && !v) setField(f.name, { visible: false, required: false, essential: false });
    else if ((p === "req" || p === "core") && v) setField(f.name, { [p === "req" ? "required" : "essential"]: true, visible: true });
    else setField(f.name, { [p === "req" ? "required" : "essential"]: v });
  };

  const setCoreFirst = (v) => patchDraft((d) => ({ ...d, layout: { ...d.layout, coreFirst: v } }));

  // quickEdit panel — pick which fields the Quick Edit drawer shows (saved immediately).
  const quickKeys = draft.layout?.quickEdit?.fields || [];
  const toggleQuickField = async (name) => {
    const next = quickKeys.includes(name) ? quickKeys.filter((k) => k !== name) : [...quickKeys, name];
    const layout = { ...(draft.layout || {}), quickEdit: { fields: next } };
    patchDraft((d) => ({ ...d, layout }));
    try {
      const doc2 = await saveFormSettings(activeKey, { layout });
      if (doc2) { setForms((p) => ({ ...p, [activeKey]: doc2 })); say(T(isCn, "已保存", "Saved")); }
    } catch (e) { say(T(isCn, "保存失败", "Save failed")); }
  };

  const save = async () => {
    if (!dirtyKeys.length) return;
    setSaving(true);
    try {
      for (const k of dirtyKeys) {
        const doc2 = await saveFormSettings(k, drafts[k]);
        if (doc2) {
          setForms((prev) => ({ ...prev, [k]: doc2 }));
          setDrafts((prev) => ({ ...prev, [k]: { sections: { ...(doc2.sections || {}) }, fields: { ...(doc2.fields || {}) }, layout: { ...(doc2.layout || {}) } } }));
        }
      }
      say(T(isCn, "已保存 " + dirtyKeys.length + " 个表单", "Saved " + dirtyKeys.length + " forms"));
    } catch (e) {
      console.error("[form-settings] save failed:", e);
      alert(e?.message || "Save failed");
    } finally { setSaving(false); }
  };

  const refresh = async () => {
    const map = await loadAllFormSettings(true);
    setForms(map || {});
    setDrafts(Object.fromEntries(Object.entries(map || {}).map(([k, d]) => [k, { sections: { ...(d?.sections || {}) }, fields: { ...(d?.fields || {}) }, layout: { ...(d?.layout || {}) } }])));
  };

  const undo = async () => { await refresh(); say(T(isCn, "已撤销未保存的更改", "Undid unsaved changes")); };

  const resetForm = async () => {
    if (!activeKey) return;
    if (!window.confirm(T(isCn, "把 " + activeKey + " 恢复为默认设置？", "Reset " + activeKey + " to defaults?"))) return;
    await fetch("/api/form-settings?formKey=" + encodeURIComponent(activeKey), { method: "DELETE" });
    await refresh();
    say(T(isCn, "已恢复默认 — 记得保存", "Reset to defaults — remember to save"));
  };

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); return; }
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (e.key === "Escape") { if (query) setQuery(""); document.activeElement.blur(); return; }
      if (!typing && e.key === "/") { e.preventDefault(); document.getElementById("fss-q")?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const stats = useMemo(() => {
    let secs = 0, fields = 0, req = 0;
    for (const k of keys) {
      for (const s of forms[k]?.discovered?.sections || []) {
        secs++;
        for (const f of s.fields || []) {
          fields++;
          const on = (drafts[k]?.sections?.[s.key]?.visible !== false);
          const rq = (drafts[k]?.fields?.[f.name] || {}).required === true;
          if (on && rq) req++;
        }
      }
    }
    return { forms: keys.length, secs, fields, req };
  }, [keys, forms, drafts]);

  if (loading) return <div className="fss"><div className="page" style={{ padding: "120px var(--pad)", textAlign: "center", color: "var(--mute)" }}>…</div></div>;

  const q = query.trim().toLowerCase();
  let total = 0, shown = 0;
  for (const s of discovered) {
    if (!(s.fields || []).length) { total++; if (sectionOn(s)) shown++; continue; }
    for (const f of s.fields) { total++; if (sectionOn(s) && fieldShow(f)) shown++; }
  }
  const match = (f) => !q || [f.label?.cn, f.label?.en, f.name, f.type].join(" ").toLowerCase().includes(q);

  return (
    <div className="fss">
      <style dangerouslySetInnerHTML={{ __html: FORM_SETTINGS_CSS }} />
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <ManagerNavDrawer sections={sections} open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname={pathname} />
      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 11</span><span>{T(isCn, "Settings — Forms", "设置 — 表单")}</span><span>{T(isCn, "Form Settings", "表单设置")}</span></div>
            <h1>{T(isCn, "表单设置", "Form Settings")}<em>.</em></h1>
            <p className="lede">{T(isCn, "决定每个表单需要哪些区块和字段。隐藏字段不会删除已存数据，只是不再显示；必填字段会在保存时校验。", "Decide which sections and fields each form asks for. Hiding a field keeps the stored value.")}</p>
          </div>
          <div className="stats">
            <div className="stat"><b>{stats.forms}</b><span className="cap">{T(isCn, "表单", "Forms")}</span></div>
            <div className="stat"><b>{stats.secs}</b><span className="cap">{T(isCn, "区块", "Sections")}</span></div>
            <div className="stat"><b>{stats.fields}</b><span className="cap">{T(isCn, "字段", "Fields")}</span></div>
            <div className="stat"><b>{stats.req}</b><span className="cap">{T(isCn, "必填", "Required")}</span></div>
          </div>
        </section>

        <div className="layout">
          <aside className="aside">
            <div className="cap t"><span>Forms</span><span>{pad(keys.length)}</span></div>
            <nav id="aside">
              {keys.map((k, i) => {
                const secs = forms[k]?.discovered?.sections?.length || 0;
                const fc = (forms[k]?.discovered?.sections || []).reduce((a, s) => a + (s.fields?.length || 0), 0);
                return (
                  <button key={k} className={"fitem" + (k === activeKey ? " on" : "") + (diffCount(k) ? " dirty" : "")} onClick={() => { setActiveKey(k); setMoreOpen(false); }}>
                    <span className="no cap">{pad(i + 1)}</span><span className="nm">{k}</span><span className="dot" />
                    <span className="sub cap">{secs} {T(isCn, "区块", "sections")} · {fc} {T(isCn, "字段", "fields")}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <section>
            <div className="ftitle">
              <h2>{activeKey}</h2>
              <span className="badge cap">{shown}/{total} {T(isCn, "显示", "shown")}</span>
              {diffCount(activeKey) ? <span className="cap mute">● {diffCount(activeKey)} {T(isCn, "项未保存", "unsaved")}</span> : null}
            </div>

            <div className="toolbar">
              <div className="cell search">
                <label className="cap" htmlFor="fss-q">{T(isCn, "筛选字段", "Filter")}</label>
                <input id="fss-q" type="text" value={query} placeholder={T(isCn, "字段名、key 或类型…", "Field name, key or type…")} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
                <span className="kbd">/</span>
              </div>
              <div className="cell coreCell">
                <div className="txt"><b>{T(isCn, "先显示核心字段", "Core fields first")}</b><span>{T(isCn, "非核心字段收进“更多信息”。", "Non-core fields collapse into More info.")}</span></div>
                <Switch on={coreFirst} label={T(isCn, "先显示核心字段", "Core fields first")} onChange={() => setCoreFirst(!coreFirst)} />
              </div>
              <div className="cell acts">
                <button className="btn ghost" onClick={resetForm}>{T(isCn, "重置表单", "Reset")}</button>
                <button className="btn solid" disabled={!dirtyKeys.length || saving} onClick={save}>{saving ? T(isCn, "保存中…", "Saving…") : T(isCn, "保存", "Save")}</button>
              </div>
            </div>

            {/* quickEdit panel — which fields show in the Quick Edit drawer */}
            <details className="qef" style={{ borderTop: "1px solid var(--line)", marginTop: 8, paddingTop: 8 }}>
              <summary className="cap" style={{ cursor: "pointer" }}>{T(isCn, "快速编辑字段", "Quick Edit fields")} · {quickKeys.length || T(isCn, "默认", "default")}</summary>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", padding: "10px 0" }}>
                {discovered.flatMap((sec) => sec.fields || []).map((f) => (
                  <label key={f.name} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11 }}>
                    <input type="checkbox" checked={quickKeys.includes(f.name)} onChange={() => toggleQuickField(f.name)} />
                    {f.label?.cn || f.label?.en || f.name}
                  </label>
                ))}
              </div>
              <p className="foot-note" style={{ margin: "0 0 10px" }}>{T(isCn, "勾选要在快速编辑抽屉里显示的字段；不勾选则默认用卡片字段。", "Tick fields to show in the Quick Edit drawer; leave empty for the default (card fields).")}</p>
            </details>

            <div id="secs">
              {discovered.map((s, si) => {
                const open = !!q || !collapsed.has(s.key);
                const on = sectionOn(s);
                const fs = (s.fields || []).filter(match);
                const secMatch = !q || [s.key, s.label?.cn, s.label?.en].join(" ").toLowerCase().includes(q);
                if (q && !fs.length && !secMatch) return null;
                const list = q && !fs.length ? (s.fields || []) : fs;
                const nShow = (s.fields || []).filter(fieldShow).length;
                const nReq = (s.fields || []).filter(fieldReq).length;
                const meta = (s.fields || []).length ? (s.label?.cn || s.key) + " · " + (s.fields || []).length + " " + T(isCn, "字段", "fields") + " · " + nShow + " " + T(isCn, "显示", "shown") + " · " + nReq + " " + T(isCn, "必填", "required") : (s.label?.cn || s.key) + " · " + (s.type || "—");
                return (
                  <section key={s.key} className={"sec" + (open ? " open" : "") + (on ? "" : " off")}>
                    <div className="shead">
                      <button className="stog" onClick={() => setCollapsed((c) => { const n = new Set(c); if (n.has(s.key)) n.delete(s.key); else n.add(s.key);; return n; })}>
                        <span className="sno cap">{pad(si + 1)}</span><span className="sname">{s.key}</span><span className="smeta cap">{meta}</span>
                      </button>
                      <span className="gline" />
                      <span className="blk cap">{T(isCn, "区块", "Section")} <Switch on={on} label={"section " + s.key} onChange={() => setSection(s.key, { visible: !on })} /></span>
                      <button className="gplus" aria-label={T(isCn, "折叠", "Collapse")} onClick={() => setCollapsed((c) => { const n = new Set(c); if (n.has(s.key)) n.delete(s.key); else n.add(s.key);; return n; })} />
                    </div>
                    <div className="sbody">
                      {!(s.fields || []).length ? (
                        <div className="nofield"><span className="cap">{s.type === "array" ? T(isCn, "列表区块", "List section") : T(isCn, "空区块", "Empty section")}</span><span>{s.type === "array" ? T(isCn, "该区块是条目列表，没有独立字段。", "This section is a list with no individual fields.") : T(isCn, "该区块没有独立字段。", "No individual fields.")}</span></div>
                      ) : (
                        <>
                          {!on && <div className="offnote cap">{T(isCn, "区块已隐藏 — 数据保留", "Section hidden — data kept")}</div>}
                          <div className="rows">
                            <div className="cols cap"><span>{T(isCn, "字段", "Field")}</span><span>{T(isCn, "类型", "Type")}</span><button disabled={!on} onClick={() => { const all = (s.fields || []).every((f) => fieldShow(f)); (s.fields || []).forEach((f) => setFlag(f, "show", !all)); }}>{T(isCn, "显示", "Show")}</button><button disabled={!on} onClick={() => { const all = (s.fields || []).every((f) => fieldReq(f)); (s.fields || []).forEach((f) => setFlag(f, "req", !all)); }}>{T(isCn, "必填", "Req")}</button><button disabled={!on} onClick={() => { const all = (s.fields || []).every((f) => fieldCore(f)); (s.fields || []).forEach((f) => setFlag(f, "core", !all)); }}>{T(isCn, "核心", "Core")}</button></div>
                            {list.map((f) => (
                              <div key={f.name} className={"row" + (fieldShow(f) ? "" : " hid")}>
                                <div className="fl"><b dangerouslySetInnerHTML={{ __html: hl(f.label?.cn || f.label?.en || f.name, q) }} /><span dangerouslySetInnerHTML={{ __html: hl(f.name, q) }} /></div>
                                <span className="tag cap">{f.type}</span>
                                {["show", "req", "core"].map((p) => {
                                  const val = p === "show" ? fieldShow(f) : p === "req" ? fieldReq(f) : fieldCore(f);
                                  return <span key={p}><Switch on={val} disabled={!on} label={f.name + " " + p} onChange={() => setFlag(f, p, !val)} /></span>;
                                })}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </section>
                );
              })}
              {discovered.length === 0 && <div className="empty-state"><b>{T(isCn, "没有匹配的字段。", "No matching fields.")}</b><span className="cap">{T(isCn, "按 Esc 清空筛选", "Press Esc to clear")}</span></div>}
            </div>
            <p className="foot-note">{T(isCn, "“核心”字段始终直接显示。", "Core fields always show directly.")}</p>
          </section>

          <Preview activeKey={activeKey} discovered={discovered} coreFirst={coreFirst} sectionOn={sectionOn} fieldShow={fieldShow} fieldReq={fieldReq} fieldCore={fieldCore} isCn={isCn} moreOpen={moreOpen} setMoreOpen={setMoreOpen} />
        </div>
      </main>

      <div className={"dock" + (totalDirty > 0 ? " show" : "")}>
        <span className="cap">{dirtyKeys.length} {T(isCn, "个表单", "forms")} · {totalDirty} {T(isCn, "项未保存更改", "unsaved changes")}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn ghost" onClick={undo}>{T(isCn, "撤销", "Undo")}</button>
          <button className="btn" disabled={saving} onClick={save}>{T(isCn, "保存", "Save")}</button>
        </div>
      </div>
      <div className={"toast cap" + (toast ? " show" : "")}>{toast}</div>
    </div>
  );
}

function Preview({ activeKey, discovered, coreFirst, sectionOn, fieldShow, fieldReq, fieldCore, isCn, moreOpen, setMoreOpen }) {
  const T = (en, cn) => (isCn ? cn : en);
  const label = (f) => f.label?.cn || f.label?.en || f.name;
  const pvField = (f) => {
    const cls = { multiline: "tall", richtext: "tall", image: "img", gallery: "img", language: "lang" }[f.type] || "";
    const inner = f.type === "language" ? "<span>中文</span><span>EN</span>" : "";
    return "<div class=\"pv-f " + cls + "\"><label>" + esc(label(f)) + (fieldReq(f) ? " *" : "") + "</label><i>" + inner + "</i></div>";
  };
  let main = "", more = "", mc = 0;
  discovered.filter(sectionOn).forEach((s) => {
    if (!(s.fields || []).length) { main += "<div class=\"pv-s\"><span class=\"cap\">" + esc(s.label?.cn || s.key) + " · " + esc(s.key) + "</span><div class=\"pv-arr cap\">+ " + T("Add entry", "添加条目") + "</div></div>"; return; }
    const fs = (s.fields || []).filter(fieldShow);
    const a = coreFirst ? fs.filter((f) => fieldCore(f) || fieldReq(f)) : fs;
    const b = coreFirst ? fs.filter((f) => !(fieldCore(f) || fieldReq(f))) : [];
    if (a.length) main += "<div class=\"pv-s\"><span class=\"cap\">" + esc(s.label?.cn || s.key) + " · " + esc(s.key) + "</span>" + a.map(pvField).join("") + "</div>";
    if (b.length) { mc += b.length; more += "<div class=\"pv-s\"><span class=\"cap\">" + esc(s.label?.cn || s.key) + " · " + esc(s.key) + "</span>" + b.map(pvField).join("") + "</div>"; }
  });
  return (
    <aside className="pv">
      <div className="pv-h"><span className="cap">{T("Editor preview", "编辑器预览")}</span><span className="cap mute">{coreFirst ? T("Core first", "核心优先") : T("All fields", "全部字段")}</span></div>
      <div className="pv-b">
        <h3>{T("New", "新建")} {activeKey}</h3>
        <div dangerouslySetInnerHTML={{ __html: main || "<div class=\"pv-none cap\">" + T("No visible fields", "没有可显示的字段") + "</div>" }} />
        {mc > 0 && (
          <>
            <button className={"pv-more cap" + (moreOpen ? " open" : "")} onClick={() => setMoreOpen(!moreOpen)}><span>{T("More info", "更多信息")} · {mc}</span><span>{moreOpen ? "−" : "+"}</span></button>
            <div dangerouslySetInnerHTML={{ __html: more }} />
          </>
        )}
      </div>
      <div className="pv-f-foot"><span className="cap mute">* {T("required", "必填")}</span><span className="btn solid" style={{ pointerEvents: "none" }}>{T("Save", "保存")}</span></div>
    </aside>
  );
}
