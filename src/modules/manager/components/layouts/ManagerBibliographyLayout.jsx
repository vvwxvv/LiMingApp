"use client";

import React, { useContext, useMemo, useState } from "react";
import Link from "next/link";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { filterByLanguage } from "@/modules/manager/utils/languageRows";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import useManagerSave from "@/modules/manager/utils/useManagerSave";
import useManagerList from "@/modules/manager/utils/useManagerList";
import ManagerLoadState from "@/modules/manager/components/ui/ManagerLoadState";
import ManagerCreatePanel from "@/modules/manager/components/forms/ManagerCreatePanel";
import { downloadCsv } from "@/modules/manager/utils/csv";

const num = (v) => String(v ?? "").trim();
const yearOf = (r) => num(r.year) || num(r.published_at).slice(0, 4) || num(r.date).slice(0, 4);
const subOf = (r) => [num(r.author), num(r.type), num(r.published_at) || num(r.date)].filter(Boolean).join(" · ");

const CREATE_FIELDS = [{"name":"title","label":"Title","labelCn":"标题","required":true,"wide":true},{"name":"author","label":"Author","labelCn":"作者"},{"name":"type","label":"Type","labelCn":"类型"},{"name":"year","label":"Year","labelCn":"年份"}];
const CSV_COLUMNS = ["title", "subtitle", "author", "type", "year", "published_at", "date", "language"];

export default function ManagerBibliographyLayout() {
  const { isCn } = useContext(LanguageContext);
  const { toast, save: saveField, remove } = useManagerSave();
  const { rows, setRows, error: loadError, reload } = useManagerList("/api/bibliography");
  const [creating, setCreating] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [q, setQ] = useState("");
  const [order, setOrder] = useState("new");
  const [groupBy, setGroupBy] = useState("type");
  const [fType, setFType] = useState("all");
  const [fYear, setFYear] = useState("all");
  const [open, setOpen] = useState(null);



  const mine = useMemo(() => filterByLanguage(rows, isCn), [rows, isCn]);

  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const hit = (r) =>
      (!ql || [r.title, r.subtitle, r.author, r.type, r.year, r.published_at, r.date].join(" ").toLowerCase().includes(ql)) &&
      (fType === "all" || num(r.type) === fType) &&
      (fYear === "all" || yearOf(r) === fYear);
    const cmp = {
      new: (a, b) => yearOf(b).localeCompare(yearOf(a)),
      old: (a, b) => yearOf(a).localeCompare(yearOf(b)),
      az: (a, b) => num(a.title).localeCompare(num(b.title)),
      author: (a, b) => num(a.author).localeCompare(num(b.author)),
    }[order];
    return mine.filter(hit).sort(cmp);
  }, [mine, q, fType, fYear, order]);

  const groups = useMemo(() => {
    if (groupBy === "none") return [["all", list]];
    const m = new Map();
    for (const r of list) {
      const k = groupBy === "type" ? (num(r.type) || "—") : (yearOf(r) || "—");
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    return [...m.entries()].sort((a, b) => (groupBy === "year" ? b[0].localeCompare(a[0]) : a[0].localeCompare(b[0])));
  }, [list, groupBy]);

  const years = useMemo(() => {
    const c = new Map();
    for (const r of mine) { const y = yearOf(r); if (y) c.set(y, (c.get(y) || 0) + 1); }
    return [...c.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [mine]);
  const maxYear = Math.max(1, ...years.map(([, n]) => n));
  const types = useMemo(() => [...new Set(mine.map((r) => num(r.type)).filter(Boolean))].sort(), [mine]);

  const save = (row, body) => {
    const id = row._id || row.id;
    return saveField("/api/bibliography/" + id, body).then((r) => {
      if (r.ok && r.modified) setRows((p) => p.map((x) => ((x._id || x.id) === id ? { ...x, ...body } : x)));
      return r.ok;
    });
  };

  const del = async (row) => {
    const id = row._id || row.id;
    if (!window.confirm(isCn ? "删除这条记录？无法撤销。" : "Delete this entry? This cannot be undone.")) return;
    const r = await remove("/api/bibliography/" + id, {
      done: isCn ? "已删除" : "Deleted",
      fail: isCn ? "删除失败，请重试" : "Delete failed, please try again",
    });
    if (r.ok) setRows((p) => p.filter((x) => (x._id || x.id) !== id));
  };

  const exportCsv = () => {
    const out = list || [];
    if (!out.length) return;
    downloadCsv("bibliography-" + new Date().toISOString().slice(0, 10) + ".csv", out, CSV_COLUMNS);
  };
  if (loadError) return (
    <div className="ed">
      <main className="page">
        <ManagerLoadState isCn={isCn} error={loadError} onRetry={reload} />
      </main>
    </div>
  );

  if (!rows) return <div className="ed" style={{ padding: 48, fontFamily: "monospace" }}>Loading…</div>;

  return (
    <div className="ed">
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 06</span><span>{isCn ? "内容 — 文献" : "Content — Bibliography"}</span><span>{isCn ? "文献" : "文献"}</span></div>
            <h1>{isCn ? "文献" : "Bibliography"}<em>.</em></h1>
          </div>
          <div className="stats">
            <div className="stat"><b>{list.length}</b><span className="cap">{isCn ? "显示" : "Shown"}</span></div>
            <div className="stat"><b>{new Set(list.map((r) => num(r.author)).filter(Boolean)).size}</b><span className="cap">{isCn ? "作者" : "Authors"}</span></div>
            <div className="stat"><b>{years.length}</b><span className="cap">{isCn ? "年份" : "Years"}</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="crumb cap">{isCn ? "显示 " : "Showing "}<b>{list.length}</b>{isCn ? " 条" : " entries"}</div>
          <div className="btns">
            <Link className="btn ghost" href="/manager/bibliography/batch_edit">{isCn ? "批量编辑" : "Batch edit"}</Link>
                        <button className="btn ghost" onClick={() => setCreating((v) => !v)}>{isCn ? "新建" : "New"}</button>
            <button className="btn ghost" onClick={exportCsv}>{isCn ? "导出 CSV" : "Export CSV"}</button>
          </div>
        </section>

        {creating ? (
          <ManagerCreatePanel
            endpoint="/api/bibliography"
            isCn={isCn}
            fields={CREATE_FIELDS}
            duplicateText={isCn ? "该邮箱已存在" : "That email already exists"}
            onCancel={() => setCreating(false)}
            onCreated={(record) => { setCreating(false); if (record) setRows((p) => [record, ...(p || [])]); }}
          />
        ) : null}

        <section className="strip-wrap">
          <div className="cap">{isCn ? <>按年份<br />分布</> : <>Distribution<br />by year</>}</div>
          <div className="strip">
            {years.map(([y, n]) => (
              <button key={y} onClick={() => { setGroupBy("year"); setFYear("all"); }} title={y + " — " + n}>
                <span className="b" data-n={n} style={{ "--h": (n / maxYear * 60) + "px" }} />
                <span className="yl">{y}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="toolbar">
          <div className="trow r1">
            <div className="cell search">
              <label className="cap" htmlFor="q">{isCn ? "搜索" : "Search"}</label>
              <input id="q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={isCn ? "标题、作者、出版物、年份…" : "Title, author, publication, year…"} autoComplete="off" />
              <span className="kbd">/</span>
            </div>
          </div>
          <div className="trow r2">
            <div className="cell"><label className="cap">{isCn ? "排序" : "Order"}</label>
              <select value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="new">{isCn ? "年份 — 新到旧" : "Year — newest"}</option>
                <option value="old">{isCn ? "年份 — 旧到新" : "Year — oldest"}</option>
                <option value="az">{isCn ? "标题 A–Z" : "Title A–Z"}</option>
                <option value="author">{isCn ? "作者 A–Z" : "Author A–Z"}</option>
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "分组" : "Group"}</label>
              <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
                <option value="type">{isCn ? "类型" : "Type"}</option>
                <option value="year">{isCn ? "年份" : "Year"}</option>
                <option value="none">{isCn ? "不分组" : "None"}</option>
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "类型" : "Type"}</label>
              <select value={fType} onChange={(e) => setFType(e.target.value)}>
                <option value="all">{isCn ? "全部类型" : "All types"}</option>
                {types.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "年份" : "Year"}</label>
              <select value={fYear} onChange={(e) => setFYear(e.target.value)}>
                <option value="all">{isCn ? "全部年份" : "All years"}</option>
                {years.map(([y]) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="cell" style={{ justifyContent: "center" }}>
              <button className="btn ghost" onClick={() => { setQ(""); setFType("all"); setFYear("all"); setOrder("new"); }}>{isCn ? "清除" : "Clear"}</button>
            </div>
          </div>
        </section>

        <div>
          {groups.map(([k, items]) => (
            <section key={k} className="group open">
              <button className="ghead"><span className="gname">{k}</span><span className="gcount cap">{items.length}</span><span className="gline" /></button>
              <div className="gbody">
                {items.map((r, i) => {
                  const id = r._id || r.id;
                  return (
                    <article key={id} className={"row" + (open === id ? " open" : "")}>
                      <div onClick={() => setOpen(open === id ? null : id)} style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "14px 0", cursor: "pointer" }}>
                        <span className="c-no cap" style={{ flex: "0 0 40px" }}>{String(i + 1).padStart(2, "0")}</span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <b style={{ display: "block", fontWeight: 400, fontSize: 17, letterSpacing: "-.015em" }}>{num(r.title) || (isCn ? "未命名" : "Untitled")}</b>
                          <small className="cap" style={{ display: "block", marginTop: 4, color: "var(--mute)" }}>{subOf(r)}</small>
                        </span>
                        <span className="cap" style={{ flex: "0 0 140px", textAlign: "right", color: "var(--mute)" }}>{num(r.type)}</span>
                        <span className="c-year" style={{ flex: "0 0 72px", textAlign: "right" }}>{yearOf(r)}</span>
                        <button className="ib" onClick={(e) => { e.stopPropagation(); del(r); }} title={isCn ? "删除" : "Delete"} style={{ flex: "0 0 auto", marginRight: 10 }}>×</button>
                        <i className="chev" style={{ flex: "0 0 auto" }} />
                      </div>
                      {open === id && (
                        <div className="rdet"><div className="rdet-in"><div className="det">
                          <div className="fgrid">
                            <div className="f c6"><label className="cap">{isCn ? "标题" : "Title"}</label><input defaultValue={num(r.title)} onBlur={(e) => save(r, { title: e.target.value })} /></div>
                            <div className="f c3"><label className="cap">{isCn ? "作者" : "Author"}</label><input defaultValue={num(r.author)} onBlur={(e) => save(r, { author: e.target.value })} /></div>
                            <div className="f c3"><label className="cap">{isCn ? "类型" : "Type"}</label><input defaultValue={num(r.type)} onBlur={(e) => save(r, { type: e.target.value })} /></div>
                            <div className="f c2"><label className="cap">{isCn ? "年份" : "Year"}</label><input defaultValue={num(r.year)} onBlur={(e) => save(r, { year: e.target.value })} /></div>
                            <div className="f c2"><label className="cap">{isCn ? "发表日期" : "Published"}</label><input defaultValue={num(r.published_at)} onBlur={(e) => save(r, { published_at: e.target.value })} /></div>
                            <div className="f c2"><label className="cap">{isCn ? "日期" : "Date"}</label><input defaultValue={num(r.date)} onBlur={(e) => save(r, { date: e.target.value })} /></div>
                            <div className="f c6"><label className="cap">{isCn ? "副标题" : "Subtitle"}</label><input defaultValue={num(r.subtitle)} onBlur={(e) => save(r, { subtitle: e.target.value })} /></div>
                          </div>
                        </div></div></div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
          {list.length === 0 && <div className="empty-state"><b>{isCn ? "暂无文献" : "Nothing found."}</b></div>}
        </div>
      </main>
      {toast ? <div className="toast show">{toast}</div> : null}
      <ManagerNavDrawer open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname="/manager/bibliography" brandName="Manager" />
    </div>
  );
}
