"use client";

import React, { useCallback, useEffect,  useRef, useState } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { usePathname } from "next/navigation";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";

const SITE_META_CSS = "/* ===== siteMeta.css ===== */\n/* Site Meta — editorial skin (no MUI). Namespaced under .sm. */\n.sm {       --pad:48px; }\n.sm .cap { font-family:var(--font-mono, monospace); font-size:10px; letter-spacing:.18em; text-transform:uppercase; }\n.sm .mute { color:var(--mute); }\n.sm .page { max-width:1680px; margin:0 auto; padding:0 var(--pad) 160px; }\n.sm .head { display:grid; grid-template-columns:1fr auto; align-items:end; gap:48px; padding:80px 0 36px; border-bottom:1px solid var(--ink); }";

const T = (isCn, en, cn) => (isCn ? cn : en);
const pad = (n) => String(n).padStart(2, "0");

function Switch({ on, lg, disabled, label, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={"sw" + (on ? " on" : "") + (lg ? " lg" : "")} disabled={disabled} onClick={onChange} />
  );
}

const TYPE_KEYS = ["artwork", "video", "series", "resume", "web", "writing", "event", "bibliography", "image", "exhibition"];

function optionLabel(o, isCn) {
  return isCn
    ? String(o?.label_cn ?? o?.label ?? o?.value ?? "")
    : String(o?.label_en ?? o?.label ?? o?.value ?? "");
}

export default function ManagerSiteMetaPageComponent() {
  const { isCn } = React.useContext(LanguageContext);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("adm");
  const [openTypes, setOpenTypes] = useState(new Set(["artwork"]));
  const [toast, setToast] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const pathname = usePathname() || "";
  const { meta: siteMeta } = useSiteMeta();
  const sections = getManagerSections(isCn, siteMeta?.menu);
  const toastTimer = useRef(null);
  const dragRef = useRef(null);

  const say = (m) => { setToast(m); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2400); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/meta", { cache: "no-store", credentials: "same-origin" });
      const json = await res.json().catch(() => ({}));
      const meta = json?.data || json || null;
      setSaved(meta);
      setDraft(meta ? JSON.parse(JSON.stringify(meta)) : meta);
    } catch (e) { console.error("meta load failed", e); }
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- load meta
  useEffect(() => { load(); }, [load]);

  const lang = isCn ? "cn" : "en";
  const Y = new Date().getFullYear();

  // ── derived view ─────────────────────────────────────────────────────────
  const menu = draft?.menu || { mainMenu: { en: [], cn: [] }, managerMenu: { en: [], cn: [] } };
  const navList = (kind) => {
    const m = kind === "pub" ? menu.mainMenu : menu.managerMenu;
    const list = m?.[lang] || [];
    return list.map((it) => ({ label: it.label || "", href: it.href || "", children: (it.dropdown || []).map((c) => ({ label: c.label || "", href: c.href || "" })) }));
  };
  const footer = {
    company: isCn ? (draft?.app_footer_cn ?? "") : (draft?.app_footer_en ?? ""),
    start: draft?.app_footer_start_year ?? 0,
    rights: isCn ? (draft?.app_footer_rights_cn ?? "") : (draft?.app_footer_rights_en ?? ""),
  };
  const seo = draft?.seo || { title: "", description: "", keywords: "", og_image: "" };
  const types = (draft?.formTypes && typeof draft.formTypes === "object") ? draft.formTypes : {};

  const isDirty = (key) => {
    if (!draft || !saved) return false;
    if (key === "status") return Boolean(draft.under_construction) !== Boolean(saved.under_construction);
    if (key === "footer") return JSON.stringify({ en: draft.app_footer_en, cn: draft.app_footer_cn, start: draft.app_footer_start_year, ren: draft.app_footer_rights_en, rcn: draft.app_footer_rights_cn }) !== JSON.stringify({ en: saved.app_footer_en, cn: saved.app_footer_cn, start: saved.app_footer_start_year, ren: saved.app_footer_rights_en, rcn: saved.app_footer_rights_cn });
    if (key === "nav") return JSON.stringify(draft.menu) !== JSON.stringify(saved.menu);
    if (key === "types") return JSON.stringify(draft.formTypes) !== JSON.stringify(saved.formTypes);
    if (key === "seo") return JSON.stringify(draft.seo) !== JSON.stringify(saved.seo);
    return false;
  };
  const dirtyCount = ["status", "footer", "nav", "types", "seo"].filter(isDirty).length;

  // ── mutations ────────────────────────────────────────────────────────────
  const setD = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const setFooter = (k, v) => setDraft((prev) => {
    const next = { ...prev };
    if (k === "start") next.app_footer_start_year = v.replace(/\D/g, "").slice(0, 4);
    else if (k === "company") { if (isCn) next.app_footer_cn = v; else next.app_footer_en = v; }
    else if (k === "rights") { if (isCn) next.app_footer_rights_cn = v; else next.app_footer_rights_en = v; }
    return next;
  });

  const setNav = (kind, updater) => {
    setDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const m = kind === "pub" ? next.menu.mainMenu : next.menu.managerMenu;
      if (!m[lang]) m[lang] = [];
      const list = m[lang].map((it) => ({ label: it.label || "", href: it.href || "", dropdown: (it.dropdown || []).map((c) => ({ label: c.label || "", href: c.href || "" })) }));
      updater(list);
      m[lang] = list.map((it) => ({ label: it.label, href: it.href, dropdown: it.children.map((c) => ({ label: c.label, href: c.href })) }));
      return next;
    });
  };

  const setTypes = (updater) => setDraft((prev) => {
    const next = JSON.parse(JSON.stringify(prev));
    if (!next.formTypes) next.formTypes = {};
    updater(next.formTypes);
    return next;
  });

  const setSeo = (k, v) => setDraft((prev) => ({ ...prev, seo: { ...(prev.seo || {}), [k]: v } }));

  const save = async () => {
    if (!dirtyCount) return;
    setSaving(true);
    try {
      const body = {
        under_construction: draft.under_construction,
        app_footer_en: draft.app_footer_en, app_footer_cn: draft.app_footer_cn,
        app_footer_start_year: draft.app_footer_start_year === "" || draft.app_footer_start_year === 0 ? 0 : Number(draft.app_footer_start_year),
        app_footer_rights_en: draft.app_footer_rights_en, app_footer_rights_cn: draft.app_footer_rights_cn,
        menu: draft.menu, seo: draft.seo, formTypes: draft.formTypes,
      };
      const res = await fetch("/api/meta", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json().catch(() => ({}));
      const meta = json?.data || draft;
      setSaved(JSON.parse(JSON.stringify(meta)));
      setDraft(JSON.parse(JSON.stringify(meta)));
      say(T(isCn, "已保存", "Saved"));
    } catch (e) { console.error("meta save failed", e); alert(e?.message || "Save failed"); }
    finally { setSaving(false); }
  };

  const undo = () => { setDraft(JSON.parse(JSON.stringify(saved))); say(T(isCn, "已撤销未保存的更改", "Undid unsaved changes")); };

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (loading || !draft) {
    return <div className="sm"><div className="page" style={{ padding: "120px var(--pad)", textAlign: "center", color: "var(--mute)" }}>…</div></div>;
  }

  const navCount = ["pub", "adm"].reduce((a, k) => a + navList(k).reduce((b, it) => b + 1 + it.children.length, 0), 0);
  const optsCount = Object.keys(types).reduce((a, k) => a + (Array.isArray(types[k]) ? types[k].length : 0), 0);
 // validation kept light in React; footer year checked inline

  return (
    <div className="sm">
      <style dangerouslySetInnerHTML={{ __html: SITE_META_CSS }} />
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <ManagerNavDrawer sections={sections} open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname={pathname} />
      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 12</span><span>{T(isCn, "Settings — Site", "设置 — 站点")}</span><span>{T(isCn, "Site Meta", "站点信息")}</span></div>
            <h1>{T(isCn, "站点信息", "Site Meta")}<em>.</em></h1>
            <p className="lede">{T(isCn, "施工状态、页脚、导航菜单、表单类型选项和 SEO 都在这里维护。所有改动在保存前不会生效。", "Maintenance, footer, navigation menus, form type options and SEO live here. Changes take effect after save.")}</p>
          </div>
          <div className="stats">
            <div className="stat"><b>{draft.under_construction ? T(isCn, "施工", "Maint") : T(isCn, "上线", "Live")}</b><span className="cap">{T(isCn, "状态", "Status")}</span></div>
            <div className="stat"><b>{navCount}</b><span className="cap">{T(isCn, "菜单项", "Menu items")}</span></div>
            <div className="stat"><b>{optsCount}</b><span className="cap">{T(isCn, "类型选项", "Type options")}</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="cap mute">{dirtyCount ? T(isCn, "未保存", "Unsaved") : T(isCn, "所有更改已保存", "All changes saved")}</div>
          <div className="btns">
            <button className="btn ghost" disabled={!dirtyCount} onClick={undo}>{T(isCn, "撤销更改", "Undo")}</button>
            <button className="btn solid" disabled={!dirtyCount || saving} onClick={save}>{saving ? T(isCn, "保存中…", "Saving…") : "✓ " + T(isCn, "保存更改", "Save changes")}</button>
          </div>
        </section>

        <div className="layout">
          <aside className="index">
            <div className="cap t"><span>Sections</span><span>05</span></div>
            <nav>
              {[["status", T(isCn, "施工状态", "Status")], ["footer", T(isCn, "页脚", "Footer")], ["nav", T(isCn, "导航菜单", "Navigation")], ["types", T(isCn, "类型选项", "Type options")], ["seo", "SEO"]].map(([k, l], i) => (
                <button key={k} className={"ix" + (isDirty(k) ? " dirty" : "")} onClick={() => document.getElementById("s-" + k)?.scrollIntoView({ behavior: "smooth" })}>
                  <span className="no cap">{pad(i + 1)}</span><span className="nm">{l}</span><span className="flag"><span className="dot" /></span>
                </button>
              ))}
            </nav>
          </aside>

          <div id="main">
            {/* 01 STATUS */}
            <section className="sec open" id="s-status">
              <div className="shead">
                <button className="stog" onClick={() => {}}><span className="sno cap">01</span><span className="sname">{T(isCn, "施工状态", "Status")}</span><span className="smeta cap">{T(isCn, "公开页面是否开放", "Whether the public site is open")}</span></button>
                <span className="gline" /><span /><button className="gplus" />
              </div>
              <div className="sbody">
                <div className={"mcard" + (draft.under_construction ? " on" : "")}>
                  <div>
                    <span className="cap">{T(isCn, "当前状态", "Current status")}{isDirty("status") ? " · " + T(isCn, "保存后生效", "takes effect after save") : ""}</span>
                    <div className="st">{draft.under_construction ? T(isCn, "施工中", "Under construction") : T(isCn, "上线中", "Live")}</div>
                    <p>{draft.under_construction ? T(isCn, "公开页面只显示施工页，访客看不到作品、展览等内容。后台照常可用，可以继续编辑。", "Public pages show only the construction page; the backend stays available.") : T(isCn, "网站对所有访客开放。需要大规模调整内容时，可以开启施工模式。", "The site is open to all visitors. Enable construction mode for large content changes.")}</p>
                  </div>
                  <Switch on={draft.under_construction} lg label={T(isCn, "网站施工中", "Site under construction")} onChange={() => { if (!draft.under_construction && !window.confirm(T(isCn, "开启施工模式？保存后访客只能看到施工页。", "Enable construction mode?"))) return; setD({ under_construction: !draft.under_construction }); }} />
                </div>
              </div>
            </section>

            {/* 02 FOOTER */}
            <section className="sec open" id="s-footer">
              <div className="shead">
                <button className="stog" onClick={() => {}}><span className="sno cap">02</span><span className="sname">{T(isCn, "页脚", "Footer")}</span><span className="smeta cap">{T(isCn, "公司名称 · 起始年份 · 版权文字", "Company · start year · copyright")}</span></button>
                <span className="gline" /><span /><button className="gplus" />
              </div>
              <div className="sbody">
                <div className="fgrid">
                  <div className="f big"><label className="cap">{T(isCn, "公司名称", "Company")}</label><input value={footer.company} placeholder={T(isCn, "例如 Li Ming Studio", "e.g. Li Ming Studio")} onChange={(e) => setFooter("company", e.target.value)} /></div>
                  <div className="f big"><label className="cap">{T(isCn, "起始年份", "Start year")} <span className="mute">{T(isCn, "可留空", "optional")}</span></label><input inputMode="numeric" maxLength="4" value={footer.start === 0 || footer.start === "0" ? "" : String(footer.start)} placeholder={String(Y)} onChange={(e) => setFooter("start", e.target.value)} /></div>
                  <div className="f w2"><label className="cap">{T(isCn, "版权文字", "Copyright text")}</label><input value={footer.rights} placeholder={T(isCn, "保留所有权利", "All rights reserved")} onChange={(e) => setFooter("rights", e.target.value)} /></div>
                </div>
                <div className="pvbox"><span className="cap">{T(isCn, "页脚预览", "Footer preview")}</span><div className="copy"><span>© {footer.start && footer.start !== "0" && Number(footer.start) !== Y ? footer.start + "–" + Y : Y} {footer.company.trim() || T(isCn, "公司名称", "Company")}. {footer.rights.trim()}</span><span className="mute">LI MING</span></div></div>
              </div>
            </section>

            {/* 03 NAV */}
            <section className="sec open" id="s-nav">
              <div className="shead">
                <button className="stog" onClick={() => {}}><span className="sno cap">03</span><span className="sname">{T(isCn, "导航菜单", "Navigation")}</span><span className="smeta cap">{T(isCn, "公开菜单与后台菜单 · 含下拉子项", "Public and manager menus · with dropdowns")}</span></button>
                <span className="gline" />
                <div className="seg">
                  <button className={tab === "pub" ? "on" : ""} onClick={() => setTab("pub")}>{T(isCn, "公开菜单", "Public")}</button>
                  <button className={tab === "adm" ? "on" : ""} onClick={() => setTab("adm")}>{T(isCn, "后台菜单", "Manager")}</button>
                </div>
                <button className="gplus" />
              </div>
              <div className="sbody">
                <div className="ncols cap"><span>№</span><span>{T(isCn, "名称", "Name")}</span><span>{T(isCn, "链接", "Link")}</span><span style={{ textAlign: "right" }}>{T(isCn, "操作", "Actions")}</span></div>
                {navList(tab).map((it, i) => (
                  <div className="ngroup" key={i}>
                    <NavRow item={it} idx={i} len={navList(tab).length} lv={0} isCn={isCn} tab={tab} onEdit={(k, v) => setNav(tab, (l) => { l[i][k] = v; })} onMove={(d) => setNav(tab, (l) => { const j = i + d; if (j < 0 || j >= l.length) return; const t = l[i]; l[i] = l[j]; l[j] = t; })} onChild={() => setNav(tab, (l) => { l[i].children.push({ label: "", href: tab === "adm" ? "/manager/" : "/" }); })} onDel={() => { if (it.children.length && !window.confirm(T(isCn, "删除该项目及其子项？", "Delete this item and its children?"))) return; setNav(tab, (l) => { l.splice(i, 1); }); }} />
                    {it.children.length > 0 && (
                      <div className="kids">
                        {it.children.map((c, j) => (
                          <NavRow key={j} item={c} idx={j} len={it.children.length} lv={1} isCn={isCn} tab={tab} onEdit={(k, v) => setNav(tab, (l) => { l[i].children[j][k] = v; })} onMove={(d) => setNav(tab, (l) => { const k = j + d; if (k < 0 || k >= l[i].children.length) return; const t = l[i].children[j]; l[i].children[j] = l[i].children[k]; l[i].children[k] = t; })} onChild={null} onDel={() => setNav(tab, (l) => { l[i].children.splice(j, 1); })} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <button className="addrow cap" onClick={() => setNav(tab, (l) => { l.push({ label: "", href: tab === "adm" ? "/manager/" : "/", children: [] }); })}>＋ <span>{T(isCn, "添加一项", "Add item")}</span></button>
                <p className="note">{T(isCn, "图库实体映射（galleryEntities）保持只读。菜单改动保存后对所有编辑者生效。", "Gallery entity mapping (galleryEntities) stays read-only. Menu changes apply to all editors after save.")}</p>
              </div>
            </section>

            {/* 04 TYPES */}
            <section className="sec open" id="s-types">
              <div className="shead">
                <button className="stog" onClick={() => {}}><span className="sno cap">04</span><span className="sname">{T(isCn, "表单类型选项", "Type options")}</span><span className="smeta cap">{T(isCn, "每个实体的 type 下拉选项", "Type dropdown options per entity")}</span></button>
                <span className="gline" /><span /><button className="gplus" />
              </div>
              <div className="sbody">
                {TYPE_KEYS.map((key, i) => {
                  const opts = Array.isArray(types[key]) ? types[key] : [];
                  const open = openTypes.has(key);
                  return (
                    <div className={"tent" + (open ? " open" : "")} key={key}>
                      <button className="thead" onClick={() => setOpenTypes((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key);; return n; })}>
                        <span className="no cap mute">{pad(i + 1)}</span><span className="tl">{T(isCn, key === "artwork" ? "作品" : key === "video" ? "视频" : key === "series" ? "系列" : key === "resume" ? "简历" : key === "web" ? "网页" : key === "writing" ? "写作" : key === "event" ? "活动" : key === "bibliography" ? "文献" : key === "image" ? "图片" : "展览", key)}</span><span className="cap mute">{key} · {pad(opts.length)} {T(isCn, "选项", "options")}</span>
                        <span className="gline" /><span className="cap mute">{isDirty("types") ? "● " + T(isCn, "已修改", "modified") : ""}</span><span className="gplus" />
                      </button>
                      <div className="tbody">
                        <div className="chips">
                          {opts.map((o, j) => (
                            <span className="chip" key={j} draggable onDragStart={() => { dragRef.current = { t: key, o: j }; }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!dragRef.current || dragRef.current.t !== key) return; setTypes((ft) => { const L = ft[key] || []; const [m] = L.splice(dragRef.current.o, 1); L.splice(j, 0, m); return ft; }); dragRef.current = null; }}>
                              <span className="ono cap">{pad(j + 1)}</span>{optionLabel(o, isCn)}<button onClick={() => setTypes((ft) => { const L = ft[key] || []; L.splice(j, 1); return ft; })}>×</button>
                            </span>
                          ))}
                          <span className="addopt">
                            <input placeholder={T(isCn, "新选项，回车添加", "New option, Enter to add")} onKeyDown={(e) => { if (e.key === "Enter") { const v = e.target.value.trim(); if (v) setTypes((ft) => { const L = ft[key] || []; if (!L.some((o) => optionLabel(o, isCn) === v)) { L.push(isCn ? { label_cn: v, label_en: v } : { label_en: v, label_cn: v }); } return ft; }); e.target.value = ""; } }} />
                            <button className="ib" onClick={(e) => { const inp = e.currentTarget.previousSibling; if (inp && inp.value.trim()) { const v = inp.value.trim(); setTypes((ft) => { const L = ft[key] || []; if (!L.some((o) => optionLabel(o, isCn) === v)) L.push(isCn ? { label_cn: v, label_en: v } : { label_en: v, label_cn: v }); return ft; }); inp.value = ""; } }}>＋</button>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <p className="note">{T(isCn, "拖动标签调整下拉顺序。删除选项不会修改已有记录。", "Drag chips to reorder the dropdown. Deleting an option never changes existing records.")}</p>
              </div>
            </section>

            {/* 05 SEO */}
            <section className="sec open" id="s-seo">
              <div className="shead">
                <button className="stog" onClick={() => {}}><span className="sno cap">05</span><span className="sname">SEO</span><span className="smeta cap">{T(isCn, "标题 · 描述 · 分享图 · 收录", "Title · description · share image · indexing")}</span></button>
                <span className="gline" /><span /><button className="gplus" />
              </div>
              <div className="sbody">
                <div className="fgrid">
                  <div className="f w2 big"><label className="cap"><span>{T(isCn, "网站标题", "Site title")}</span><span className="cnt">{seo.title.length} / 60</span></label><input value={seo.title || ""} placeholder="Li Ming 李明" onChange={(e) => setSeo("title", e.target.value)} /></div>
                  <div className="f w2"><label className="cap"><span>{T(isCn, "描述", "Description")}</span><span className="cnt">{String(seo.description || "").length} / 160</span></label><textarea rows="3" value={seo.description || ""} onChange={(e) => setSeo("description", e.target.value)} /></div>
                  <div className="f"><label className="cap">{T(isCn, "关键词", "Keywords")} <span className="mute">{T(isCn, "逗号分隔", "comma-separated")}</span></label><input value={seo.keywords || ""} onChange={(e) => setSeo("keywords", e.target.value)} /></div>
                  <div className="f"><label className="cap">{T(isCn, "分享图 URL", "Share image URL")}</label><input value={seo.og_image || ""} onChange={(e) => setSeo("og_image", e.target.value)} /></div>
                  <div className="f w2"><div className="swrow"><div><b>{T(isCn, "允许搜索引擎收录", "Allow search engine indexing")}</b><span>{T(isCn, "关闭后添加 noindex，施工期间建议关闭", "Adds noindex when off; recommended off during construction")}</span></div><Switch on={seo.index !== false} label="index" onChange={() => setSeo("index", seo.index === false ? true : false)} /></div></div>
                </div>
                <div className="pvbox"><span className="cap">{T(isCn, "搜索结果预览", "Search result preview")}</span><div className="snip"><div className="u">liming.art › {T(isCn, "首页", "Home")}</div><div className="tt">{seo.title || T(isCn, "未命名网站", "Untitled site")}</div><div className="ds">{seo.description || T(isCn, "（未填写描述）", "(no description)")}</div></div></div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <div className={"dock" + (dirtyCount > 0 ? " show" : "")}>
        <span className="cap">{dirtyCount} {T(isCn, "个部分有未保存更改", "sections with unsaved changes")}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn ghost" onClick={undo}>{T(isCn, "撤销", "Undo")}</button>
          <button className="btn" disabled={saving} onClick={save}>{T(isCn, "保存", "Save")}</button>
        </div>
      </div>
      <div className={"toast cap" + (toast ? " show" : "")}>{toast}</div>
    </div>
  );
}

function NavRow({ item, idx, len, lv, isCn, tab, onEdit, onMove, onChild, onDel }) {
  return (
    <div className={"nrow" + (lv ? "" : " top")}>
      <span className="ord cap">{pad(idx + 1)}</span>
      <input className="l" value={item.label} placeholder={T(isCn, "名称", "Name")} onChange={(e) => onEdit("label", e.target.value)} />
      <span className="hc">
        <input className="h" value={item.href} placeholder={tab === "adm" ? "/manager/…" : "/…"} onChange={(e) => onEdit("href", e.target.value)} />
        {item.href && tab === "adm" && !item.href.startsWith("/manager") ? <em className="nerr" style={{ display: "block" }}>{T(isCn, "后台链接需以 /manager 开头", "Manager links must start with /manager")}</em> : null}
      </span>
      <span className="nact">
        <button className="ib" disabled={idx === 0} onClick={() => onMove(-1)}>↑</button>
        <button className="ib" disabled={idx === len - 1} onClick={() => onMove(1)}>↓</button>
        {onChild ? <button className="ib cap" onClick={onChild}>{T(isCn, "+ 子项", "+ child")}</button> : null}
        <button className="ib del" onClick={onDel}>×</button>
      </span>
    </div>
  );
}
