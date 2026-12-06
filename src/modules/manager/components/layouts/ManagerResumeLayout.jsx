"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { filterByLanguage } from "@/modules/manager/utils/languageRows";
import useManagerSave from "@/modules/manager/utils/useManagerSave";
import useManagerList from "@/modules/manager/utils/useManagerList";
import ManagerLoadState from "@/modules/manager/components/ui/ManagerLoadState";
import ManagerCreatePanel from "@/modules/manager/components/forms/ManagerCreatePanel";
import { downloadCsv } from "@/modules/manager/utils/csv";
import { labelForType, normalizeTypeKey, storeValueForType, orderKeys, DEFAULT_GROUP_ORDER } from "@/modules/manager/utils/groupTypes";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import ManagerGroupOrder from "@/modules/manager/components/layouts/ManagerGroupOrder";

const num = (v) => String(v ?? "").trim();

const orderOrderForRender = (saved, keys) => (Array.isArray(saved) && saved.length ? saved : keys);

const CREATE_FIELDS = [{"name":"description","label":"Description","labelCn":"描述","required":true,"wide":true},{"name":"year","label":"Year","labelCn":"年份"},{"name":"start_date","label":"Start (MM/YYYY)","labelCn":"开始 (MM/YYYY)"},{"name":"end_date","label":"End (MM/YYYY)","labelCn":"结束 (MM/YYYY)"}];
const CSV_COLUMNS = ["description", "year", "start_date", "end_date", "type", "mark", "introduction", "language"];

export default function ManagerResumeLayout() {
  const { isCn } = useContext(LanguageContext);
  const { toast, save: saveField, remove } = useManagerSave();
  const { rows, setRows, error: loadError, reload } = useManagerList("/api/resume");
  const [creating, setCreating] = useState(false);
  const [q, setQ] = useState("");
  const [order, setOrder] = useState("new");
  const [groupBy, setGroupBy] = useState("type");
  const [fType, setFType] = useState("all");
  const [fYear, setFYear] = useState("all");
  const [open, setOpen] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [groupOrderState, setGroupOrder] = useState([]);

  useEffect(() => {
    fetch("/api/meta", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { const g = (j && (j.data || j).groupOrder); if (Array.isArray(g)) setGroupOrder(g); })
      .catch(() => {});
  }, []);

  const saveGroupOrder = (keys) => {
    setGroupOrder(keys);
    fetch("/api/meta", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: window.location.origin },
      body: JSON.stringify({ groupOrder: keys }),
    }).catch(() => {});
  };


  const lang = isCn ? "CN" : "EN";
  const mine = useMemo(() => filterByLanguage(rows, isCn), [rows, isCn]);
  const noLang = useMemo(() => (rows || []).filter((r) => !num(r.language)).length, [rows]);

  const typeKey = (r) => normalizeTypeKey(r.type) || "other";
  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const filter = (r) =>
      (!ql || [r.description, r.artist, r.type, r.year, r.start_date, r.end_date].join(" ").toLowerCase().includes(ql)) &&
      (fType === "all" || typeKey(r) === fType) &&
      (fYear === "all" || num(r.year) === fYear);
    const cmp = {
      new: (a, b) => num(b.year).localeCompare(num(a.year)),
      old: (a, b) => num(a.year).localeCompare(num(b.year)),
      az: (a, b) => num(a.description).localeCompare(num(b.description)),
      type: (a, b) => typeKey(a).localeCompare(typeKey(b)),
    }[order];
    return mine.filter(filter).sort(cmp);
  }, [mine, q, fType, fYear, order]);

  const groups = useMemo(() => {
    if (groupBy === "none") return [["all", list]];
    const m = new Map();
    for (const r of list) {
      const k = groupBy === "type" ? typeKey(r) : (num(r.year) || "none");
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    const keys = orderKeys([...m.keys()], groupBy === "type" ? DEFAULT_GROUP_ORDER : []);
    return keys.map((k) => [k, m.get(k)]);
  }, [list, groupBy]);

  const years = useMemo(() => {
    const c = new Map();
    for (const r of mine) { const y = num(r.year); if (y) c.set(y, (c.get(y) || 0) + 1); }
    return [...c.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [mine]);
  const maxYear = Math.max(1, ...years.map(([, n]) => n));
  const typeKeys = useMemo(() => orderKeys([...new Set(mine.map(typeKey))], DEFAULT_GROUP_ORDER), [mine]);
  const label = (k) => (k === "other" ? (isCn ? "未分类" : "Uncategorised") : k === "none" ? (isCn ? "无年份" : "No year") : labelForType(k, isCn));

  const save = async (row, patch) => {
    const body = { ...patch };
    if (patch.type !== undefined) body.type = storeValueForType(patch.type, isCn);
    const r = await saveField("/api/resume/" + (row._id || row.id), body);
    if (r.ok && r.modified) {
      setRows((prev) => prev.map((x) => ((x._id || x.id) === (row._id || row.id) ? { ...x, ...body } : x)));
    }
  };

  const del = async (row) => {
    const id = row._id || row.id;
    if (!window.confirm(isCn ? "删除这条记录？无法撤销。" : "Delete this entry? This cannot be undone.")) return;
    const r = await remove("/api/resume/" + id, {
      done: isCn ? "已删除" : "Deleted",
      fail: isCn ? "删除失败，请重试" : "Delete failed, please try again",
    });
    if (r.ok) setRows((p) => p.filter((x) => (x._id || x.id) !== id));
  };

  const exportCsv = () => {
    const out = list || [];
    if (!out.length) return;
    downloadCsv("resume-" + new Date().toISOString().slice(0, 10) + ".csv", out, CSV_COLUMNS);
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

      {(noLang > 0) && (
        <div className="notice">
          <span className="cap">{isCn ? "数据" : "Data"}</span>
          <p>{isCn ? noLang + " 条记录缺少语言，未显示。" : noLang + " entries have no language and are hidden."}</p>
        </div>
      )}

      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 07</span><span>{isCn ? "关于 — 履历" : "About — Resume"}</span><span>{isCn ? "履历" : "履历"}</span></div>
            <h1>{isCn ? "履历" : "Resume"}<em>.</em></h1>
          </div>
          <div className="stats">
            <div className="stat"><b>{list.length}</b><span className="cap">{isCn ? "显示" : "Shown"}</span></div>
            <div className="stat"><b>{new Set(list.map((r) => num(r.year)).filter(Boolean)).size}</b><span className="cap">{isCn ? "年份" : "Years"}</span></div>
            <div className="stat"><b>{new Set(list.map(typeKey)).size}</b><span className="cap">{isCn ? "类型" : "Types"}</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="crumb cap">{isCn ? "显示 " : "Showing "}<b>{list.length}</b>{isCn ? " 条" : " entries"}</div>
          <div className="btns">
            <Link className="btn ghost" href="/manager/resume/batch_edit">{isCn ? "批量编辑" : "Batch edit"}</Link>
                        <button className="btn ghost" onClick={() => setCreating((v) => !v)}>{isCn ? "新建" : "New"}</button>
            <button className="btn ghost" onClick={exportCsv}>{isCn ? "导出 CSV" : "Export CSV"}</button>
          </div>
        </section>

        {creating ? (
          <ManagerCreatePanel
            endpoint="/api/resume"
            isCn={isCn}
            fields={CREATE_FIELDS}
            preset={{ language: lang }}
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
              <input id="q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={isCn ? "描述、机构、类型、年份…" : "Description, venue, type, year…"} autoComplete="off" />
              <span className="kbd">/</span>
            </div>
          </div>
          <div className="trow r2">
            <div className="cell"><label className="cap">{isCn ? "排序" : "Order"}</label>
              <select value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="new">{isCn ? "年份 — 新到旧" : "Year — newest"}</option>
                <option value="old">{isCn ? "年份 — 旧到新" : "Year — oldest"}</option>
                <option value="az">{isCn ? "描述 A–Z" : "Description A–Z"}</option>
                <option value="type">{isCn ? "类型" : "Type"}</option>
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
                {typeKeys.map((k) => <option key={k} value={k}>{label(k)}</option>)}
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "年份" : "Year"}</label>
              <select value={fYear} onChange={(e) => setFYear(e.target.value)}>
                <option value="all">{isCn ? "全部年份" : "All years"}</option>
                {years.map(([y]) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <ManagerGroupOrder
              isCn={isCn}
              groupKey="resume"
              presentKeys={typeKeys}
              order={orderOrderForRender(groupOrderState, typeKeys)}
              onChange={saveGroupOrder}
            />
            <div className="cell" style={{ justifyContent: "center" }}>
              <button className="btn ghost" onClick={() => { setQ(""); setFType("all"); setFYear("all"); setOrder("new"); }}>{isCn ? "清除" : "Clear"}</button>
            </div>
          </div>
        </section>

        <div>
          {groups.map(([k, items]) => (
            <section key={k} className="group open">
              <button className="ghead"><span className="gname">{label(k)}</span><span className="gcount cap">{items.length}</span><span className="gline" /></button>
              <div className="gbody">
                {items.map((r, i) => {
                  const id = r._id || r.id;
                  const sub = [num(r.start_date) && num(r.end_date) ? num(r.start_date) + " – " + num(r.end_date) : num(r.start_date), labelForType(r.type, isCn), num(r.mark)].filter(Boolean).join(" · ");
                  return (
                    <article key={id} className={"row" + (open === id ? " open" : "")}>
                      <div onClick={() => setOpen(open === id ? null : id)} style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "14px 0", cursor: "pointer" }}>
                        <span className="c-no cap" style={{ flex: "0 0 40px" }}>{String(i + 1).padStart(2, "0")}</span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <b style={{ display: "block", fontWeight: 400, fontSize: 17, letterSpacing: "-.015em" }}>{num(r.description) || (isCn ? "未命名条目" : "Untitled entry")}</b>
                          <small className="cap" style={{ display: "block", marginTop: 4, color: "var(--mute)" }}>{sub}</small>
                        </span>
                        <span className="cap" style={{ flex: "0 0 120px", textAlign: "right", color: "var(--mute)" }}>{labelForType(r.type, isCn)}</span>
                        <span className="c-year" style={{ flex: "0 0 72px", textAlign: "right" }}>{num(r.year)}</span>
                        <button className="ib" onClick={(e) => { e.stopPropagation(); del(r); }} title={isCn ? "删除" : "Delete"} style={{ flex: "0 0 auto", marginRight: 10 }}>×</button>
                        <i className="chev" style={{ flex: "0 0 auto" }} />
                      </div>
                      {open === id && (
                        <div className="rdet"><div className="rdet-in"><div className="det">
                          <div className="fgrid">
                            <div className="f c6"><label className="cap">{isCn ? "描述" : "Description"}</label>
                              <input defaultValue={num(r.description)} onBlur={(e) => save(r, { description: e.target.value })} />
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "年份" : "Year"}</label>
                              <input defaultValue={num(r.year)} onBlur={(e) => save(r, { year: e.target.value })} />
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "开始" : "Start"}</label>
                              <input defaultValue={num(r.start_date)} onBlur={(e) => save(r, { start_date: e.target.value })} />
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "结束" : "End"}</label>
                              <input defaultValue={num(r.end_date)} onBlur={(e) => save(r, { end_date: e.target.value })} />
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "类型" : "Type"}</label>
                              <select defaultValue={typeKey(r)} onChange={(e) => save(r, { type: e.target.value })}>
                                {DEFAULT_GROUP_ORDER.map((kk) => <option key={kk} value={kk}>{labelForType(kk, isCn)}</option>)}
                              </select>
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "标注" : "Mark"}</label>
                              <input defaultValue={num(r.mark)} onBlur={(e) => save(r, { mark: e.target.value })} />
                            </div>
                            <div className="f c2"><label className="cap">{isCn ? "语言（只读）" : "Language (read-only)"}</label>
                              <input value={num(r.language)} readOnly />
                            </div>
                            <div className="f c6"><label className="cap">{isCn ? "简介（每行一段）" : "Introduction (one paragraph per line)"}</label>
                              <textarea rows={4} defaultValue={(r.introduction || []).join("\n")} onBlur={(e) => save(r, { introduction: e.target.value.split("\n").filter(Boolean) })} />
                            </div>
                          </div>
                        </div></div></div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
          {list.length === 0 && <div className="empty-state"><b>{isCn ? "暂无中文履历" : "Nothing found."}</b></div>}
        </div>
      </main>
      {toast ? <div className="toast show">{toast}</div> : null}
      <ManagerNavDrawer open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname="/manager/resume" brandName="Manager" />
    </div>
  );
}
