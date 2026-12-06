"use client";

import React, { useContext, useMemo, useState } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import useManagerSave from "@/modules/manager/utils/useManagerSave";
import useManagerList from "@/modules/manager/utils/useManagerList";
import ManagerLoadState from "@/modules/manager/components/ui/ManagerLoadState";
import ManagerCreatePanel from "@/modules/manager/components/forms/ManagerCreatePanel";
import { downloadCsv } from "@/modules/manager/utils/csv";
import { monthKey, yearKey, dayKey, parseStoredDate } from "@/utils/storedDate";

const num = (v) => String(v ?? "").trim();
const ym = (r) => monthKey(r.createdAt);
const yr = (r) => yearKey(r.createdAt);
const dateStr = (r) => dayKey(r.createdAt);
const domainOf = (r) => (num(r.email).split("@")[1] || "").toLowerCase();
const isActive = (r) => r.isActive !== false;
const stamp = (r) => { const d = parseStoredDate(r.createdAt); return d ? d.getTime() : 0; };

const CREATE_FIELDS = [{"name":"name","label":"Name","labelCn":"姓名","required":true},{"name":"email","label":"Email","labelCn":"邮箱","required":true,"wide":true}];
const CSV_COLUMNS = ["name", "email", "isActive", "createdAt"];

export default function ManagerSubscribersLayout() {
  const { isCn } = useContext(LanguageContext);
  const { toast, save: saveField, remove } = useManagerSave();
  const { rows, setRows, error: loadError, reload } = useManagerList("/api/subscribe");
  const [creating, setCreating] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [q, setQ] = useState("");
  const [order, setOrder] = useState("new");
  const [groupBy, setGroupBy] = useState("month");
  const [fStatus, setFStatus] = useState("all");
  const [fYear, setFYear] = useState("all");
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);


  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const hit = (r) =>
      (!ql || [r.name, r.email].join(" ").toLowerCase().includes(ql)) &&
      (fStatus === "all" || (fStatus === "active" ? isActive(r) : !isActive(r))) &&
      (fYear === "all" || yr(r) === fYear);
    const cmp = {
      // Stored dates come in two shapes; compare real instants, not raw strings.
      new: (a, b) => (stamp(b) - stamp(a)),
      old: (a, b) => (stamp(a) - stamp(b)),
      name: (a, b) => num(a.name).localeCompare(num(b.name)),
      email: (a, b) => num(a.email).localeCompare(num(b.email)),
    }[order];
    return (rows || []).filter(hit).sort(cmp);
  }, [rows, q, fStatus, fYear, order]);

  const groups = useMemo(() => {
    if (groupBy === "none") return [["all", list]];
    const m = new Map();
    for (const r of list) {
      const k = groupBy === "month" ? (ym(r) || "—") : groupBy === "status" ? (isActive(r) ? "active" : "inactive") : (yr(r) || "—");
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    return [...m.entries()].sort((a, b) => (groupBy === "status" ? a[0].localeCompare(b[0]) : b[0].localeCompare(a[0])));
  }, [list, groupBy]);

  const months = useMemo(() => {
    const c = new Map();
    for (const r of rows || []) { const k = ym(r); if (k) c.set(k, (c.get(k) || 0) + 1); }
    return [...c.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [rows]);
  const maxMonth = Math.max(1, ...months.map(([, n]) => n));
  const years = useMemo(() => [...new Set((rows || []).map(yr).filter(Boolean))].sort().reverse(), [rows]);

  const patch = (row, body) => {
    const id = row._id || row.id;
    return saveField("/api/subscribe/" + id, body).then((r) => {
      if (r.ok && r.modified) setRows((p) => p.map((x) => ((x._id || x.id) === id ? { ...x, ...body } : x)));
      return r.ok;
    });
  };

  const copyActive = async () => {
    const emails = (rows || []).filter((r) => isActive(r) && num(r.email)).map((r) => num(r.email));
    setBusy(true);
    try { await navigator.clipboard.writeText(emails.join(", ")); } catch {}
    setBusy(false);
    window.alert((isCn ? "已复制 " : "Copied ") + emails.length + (isCn ? " 个邮箱" : " emails"));
  };

  const del = async (row) => {
    const id = row._id || row.id;
    if (!window.confirm(isCn ? "删除这条记录？无法撤销。" : "Delete this entry? This cannot be undone.")) return;
    const r = await remove("/api/subscribe/" + id, {
      done: isCn ? "已删除" : "Deleted",
      fail: isCn ? "删除失败，请重试" : "Delete failed, please try again",
    });
    if (r.ok) setRows((p) => p.filter((x) => (x._id || x.id) !== id));
  };

  const exportCsv = () => {
    const out = list || [];
    if (!out.length) return;
    downloadCsv("subscribe-" + new Date().toISOString().slice(0, 10) + ".csv", out, CSV_COLUMNS);
  };
  if (loadError) return (
    <div className="ed">
      <main className="page">
        <ManagerLoadState isCn={isCn} error={loadError} onRetry={reload} />
      </main>
    </div>
  );

  if (!rows) return <div className="ed" style={{ padding: 48, fontFamily: "monospace" }}>Loading…</div>;

  const label = (k) => k === "active" ? (isCn ? "已确认" : "Active") : k === "inactive" ? (isCn ? "未确认" : "Inactive") : k;

  return (
    <div className="ed">
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 04</span><span>{isCn ? "设置 — 订阅" : "Settings — Subscribers"}</span><span>{isCn ? "订阅" : "订阅"}</span></div>
            <h1>{isCn ? "订阅" : "Subscribers"}<em>.</em></h1>
          </div>
          <div className="stats">
            <div className="stat"><b>{list.length}</b><span className="cap">{isCn ? "显示" : "Shown"}</span></div>
            <div className="stat"><b>{list.filter(isActive).length}</b><span className="cap">{isCn ? "已确认" : "Active"}</span></div>
            <div className="stat"><b>{list.filter((r) => !isActive(r)).length}</b><span className="cap">{isCn ? "未确认" : "Inactive"}</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="crumb cap">{isCn ? "显示 " : "Showing "}<b>{list.length}</b>{isCn ? " 位" : " subscribers"}</div>
          <div className="btns">
            <button className="btn ghost" onClick={copyActive} disabled={busy}>{isCn ? "复制已确认邮箱" : "Copy active emails"}</button>
            <button className="btn ghost" onClick={() => setCreating((v) => !v)}>{isCn ? "新建" : "New"}</button>
            <button className="btn ghost" onClick={exportCsv}>{isCn ? "导出 CSV" : "Export CSV"}</button>
          </div>
        </section>

        {creating ? (
          <ManagerCreatePanel
            endpoint="/api/subscribe"
            isCn={isCn}
            fields={CREATE_FIELDS}
            duplicateText={isCn ? "该邮箱已存在" : "That email already exists"}
            onCancel={() => setCreating(false)}
            onCreated={(record) => { setCreating(false); if (record) setRows((p) => [record, ...(p || [])]); }}
          />
        ) : null}

        <section className="strip-wrap">
          <div className="cap">{isCn ? <>按月<br />订阅</> : <>Sign-ups<br />by month</>}</div>
          <div className="strip">
            {months.map(([k, n]) => (
              <button key={k} onClick={() => { setGroupBy("month"); setFYear("all"); }} title={k + " — " + n}>
                <span className="b" data-n={n} style={{ "--h": (n / maxMonth * 60) + "px" }} />
                <span className="yl">{k}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="toolbar">
          <div className="trow r1">
            <div className="cell search">
              <label className="cap" htmlFor="q">{isCn ? "搜索" : "Search"}</label>
              <input id="q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={isCn ? "姓名、邮箱…" : "Name, email…"} autoComplete="off" />
              <span className="kbd">/</span>
            </div>
          </div>
          <div className="trow r2">
            <div className="cell"><label className="cap">{isCn ? "排序" : "Order"}</label>
              <select value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="new">{isCn ? "最新" : "Newest"}</option>
                <option value="old">{isCn ? "最早" : "Oldest"}</option>
                <option value="name">{isCn ? "姓名 A–Z" : "Name A–Z"}</option>
                <option value="email">{isCn ? "邮箱 A–Z" : "Email A–Z"}</option>
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "分组" : "Group"}</label>
              <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
                <option value="month">{isCn ? "月份" : "Month"}</option>
                <option value="status">{isCn ? "状态" : "Status"}</option>
                <option value="year">{isCn ? "年份" : "Year"}</option>
                <option value="none">{isCn ? "不分组" : "None"}</option>
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "状态" : "Status"}</label>
              <select value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
                <option value="all">{isCn ? "全部" : "All"}</option>
                <option value="active">{isCn ? "已确认" : "Active"}</option>
                <option value="inactive">{isCn ? "未确认" : "Inactive"}</option>
              </select>
            </div>
            <div className="cell"><label className="cap">{isCn ? "年份" : "Year"}</label>
              <select value={fYear} onChange={(e) => setFYear(e.target.value)}>
                <option value="all">{isCn ? "全部年份" : "All years"}</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="cell" style={{ justifyContent: "center" }}>
              <button className="btn ghost" onClick={() => { setQ(""); setFStatus("all"); setFYear("all"); setOrder("new"); }}>{isCn ? "清除" : "Clear"}</button>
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
                  const active = isActive(r);
                  return (
                    <article key={id} className={"row" + (open === id ? " open" : "") + (active ? "" : " off")}>
                      <div onClick={() => setOpen(open === id ? null : id)} style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "14px 0", cursor: "pointer" }}>
                        <span className="c-no cap" style={{ flex: "0 0 40px" }}>{String(i + 1).padStart(2, "0")}</span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <b style={{ display: "block", fontWeight: 400, fontSize: 17 }}>{num(r.name) || (isCn ? "未命名" : "Unnamed")}</b>
                          <small className="cap" style={{ display: "block", marginTop: 4, color: "var(--mute)" }}>{[num(r.email), dateStr(r)].filter(Boolean).join(" · ")}</small>
                        </span>
                        <span className="cap" style={{ flex: "0 0 160px", textAlign: "right", color: "var(--mute)" }}>{domainOf(r)}</span>
                        <span className="cap" style={{ flex: "0 0 90px", textAlign: "right" }}>{active ? (isCn ? "已确认" : "Active") : (isCn ? "未确认" : "Inactive")}</span>
                        <span className="c-year" style={{ flex: "0 0 96px", textAlign: "right" }}>{dateStr(r)}</span>
                        <button className="ib" onClick={(e) => { e.stopPropagation(); del(r); }} title={isCn ? "删除" : "Delete"} style={{ flex: "0 0 auto", marginRight: 10 }}>×</button>
                        <i className="chev" style={{ flex: "0 0 auto" }} />
                      </div>
                      {open === id && (
                        <div className="rdet"><div className="rdet-in"><div className="det">
                          <div className="fgrid">
                            <div className="f c3"><label className="cap">{isCn ? "姓名" : "Name"}</label><input defaultValue={num(r.name)} onBlur={(e) => patch(r, { name: e.target.value })} /></div>
                            <div className="f c3"><label className="cap">{isCn ? "邮箱" : "Email"}</label><input defaultValue={num(r.email)} onBlur={(e) => patch(r, { email: e.target.value.trim() })} /></div>
                            <div className="f c3"><label className="cap">{isCn ? "订阅时间（只读）" : "Subscribed (read-only)"}</label><input value={dateStr(r)} readOnly /></div>
                            <div className="f c3"><label className="cap">{isCn ? "状态" : "Status"}</label>
                              <button className="btn" onClick={() => patch(r, { isActive: !active })}>{active ? (isCn ? "设为未确认" : "Set inactive") : (isCn ? "设为已确认" : "Set active")}</button>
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
          {list.length === 0 && <div className="empty-state"><b>{isCn ? "暂无订阅" : "No subscribers yet."}</b></div>}
        </div>
      </main>
      {toast ? <div className="toast show">{toast}</div> : null}
      <ManagerNavDrawer open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname="/manager/subscribe" brandName="Manager" />
    </div>
  );
}
