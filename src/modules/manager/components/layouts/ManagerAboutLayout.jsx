"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { filterByLanguage } from "@/modules/manager/utils/languageRows";
import { usePathname } from "next/navigation";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";
import { isArtistWebsite } from "@/utils/artistUtils";
import { tip } from "@/utils/managerTooltip";
import { INITIAL_LETTERS, initialOf, groupEntries } from "./aboutInitialGroup";
import QuickEditDrawer from "@/modules/manager/components/quickedit/QuickEditDrawer";
import EditIcon from "@/components/icons/EditIcon";
import TrashIcon from "@/components/icons/TrashIcon";


const IS_ARTIST_SITE = isArtistWebsite();

// Quick-edit drawer for About entries — the SAME drawer the artwork manager uses.
// Only scalar fields work in the quick drawer; the bio (introductions[]) is
// edited in the full form. `artist` is the entry name field.
const ABOUT_QE_CONFIG = {
  api: "/api/about",
  key: "about",
  title: { en: "About", cn: "关于" },
  editHref: (id) => "/manager/about/" + id + "/edit",
  cardView: {
    imageField: "portrait_image_url",
    fields: [
      { key: "artist", label: { en: "Name", cn: "姓名" } },
      { key: "caption", label: { en: "Caption", cn: "说明" } },
    ],
  },
};

const ICON = {
  edit: <svg viewBox="0 0 16 16"><path d="M10.5 2.5l3 3L5 14H2v-3z M9 4l3 3" /></svg>,
  quick: <svg viewBox="0 0 16 16"><path d="M2 13.5h12M3 10.5l7.5-7.5 2 2L5 12.5H3z" /></svg>,
  copy: <svg viewBox="0 0 16 16"><rect x="5" y="5" width="9" height="9" /><path d="M11 5V2H2v9h3" /></svg>,
  del: <svg viewBox="0 0 16 16"><path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v5M9.2 6.5v5" /></svg>,
  check: <svg viewBox="0 0 16 16"><path d="M2.5 8.5l3.5 3.5 7.5-8" /></svg>,
};

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (t) => (t ? new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "\u2014");

const complete = (p) => !!p.portrait && p.bio.length > 0;

function CvSec({ title, rows, clip }) {
  if (!rows.length) return null;
  const shown = clip && rows.length > 6 ? rows.slice(0, 6) : rows;
  return (
    <section className="cvsec">
      <h5 className="cap"><span>{title}</span><span>{pad(rows.length)}</span></h5>
      <ol>{shown.map((r, j) => <li key={j}><span className="y">{r[0] || "—"}</span><span>{r[1]}</span></li>)}</ol>
    </section>
  );
}

function Entry({ p, i, open, qe, onToggle, onEdit, onDelete, onQSave, onQCancel }) {
  const ini = p.name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase() || "—";
  const fig = p.portrait
    ? <figure className="portrait has"><img src={p.portrait} alt={p.name} loading="lazy" /><span className="zoom cap">View ↗</span></figure>
    : <figure className="portrait"><div className="plate"><span className="mk tl" /><span className="mk tr" /><span className="mk bl" /><span className="mk br" /><div className="pt cap"><span>Entry {pad(p.id)}</span><span>{p.born || ""}</span></div><h4>{ini}</h4><div className="pb cap"><span>{p.name}</span><span>No portrait</span></div></div></figure>;

  return (
    <article className={`entry ${open ? "open" : ""} ${qe ? "qe" : ""}${IS_ARTIST_SITE ? " is-artist" : ""}`} data-id={p.id}>
      {IS_ARTIST_SITE ? (
        <div className="ehead no-eno">
          <span className="ename">{p.name || "Untitled entry"}{p.zh ? <small>{p.zh}</small> : null}</span>
          <span className="emeta cap">{[p.born && "b. " + p.born, p.based].filter(Boolean).join(" · ")}</span>
          <span className={`status cap ${p.status === "Draft" ? "draft" : ""}`}>{p.status}</span>
        </div>
      ) : (
        <button className="ehead" onClick={onToggle}>
          <span className="eno cap">{pad(i + 1)}</span>
          <span className="ename">{p.name || "Untitled entry"}{p.zh ? <small>{p.zh}</small> : null}</span>
          <span className="emeta cap">{[p.born && "b. " + p.born, p.based].filter(Boolean).join(" · ")}</span>
          <span className={`status cap ${p.status === "Draft" ? "draft" : ""}`}>{p.status}</span>
          <span className="gplus" />
        </button>
      )}

      {qe ? (
        <div className="ebar qe-on">
          <span className="meta cap">Quick edit — type directly · one paragraph per line · Esc to cancel</span>
          <div className="seg">
            <button className="ib cap" onClick={onQCancel}><span>Cancel</span></button>
            <button className="ib cap solid" onClick={onQSave}>{ICON.check}<span>Save bio</span></button>
          </div>
        </div>
      ) : (
        <div className="ebar">
          <span className="meta cap">Entry {pad(p.id)} · Edited {fmtDate(p.edited)}</span>
        </div>
      )}

      <div className="ebody">
        <div className="main">
          <div className="bio">
            {p.bio.length ? p.bio.map((x, k) => <p key={k}>{x}</p>) : <p className="none">No biography yet.</p>}
          </div>
          {p.caption ? <div className="figcap">{p.caption}</div> : null}
          <div className="cv">
            <CvSec title="Awards" rows={p.awards} />
            <CvSec title="Selected solo & duo exhibitions" rows={p.solo} />
            <CvSec title="Selected group exhibitions" rows={p.group} clip />
          </div>
        </div>
        <aside className="side">
          {fig}
        </aside>
      </div>
      <div className="efoot">
        <button className="ib" onClick={onEdit} aria-label="Edit"><EditIcon /></button>
        <span className="efoot-sep" aria-hidden="true">|</span>
        <button className="ib del" onClick={onDelete} aria-label="Delete"><TrashIcon /></button>
      </div>
    </article>
  );
}

const mapAboutRow = (r, i) => ({
  id: i + 1,
  name: r.artist || "",
  zh: "",
  born: "",
  place: "",
  based: "",
  edu: "",
  status: "Published",
  portrait: r.portrait_image_url || "",
  caption: r.caption || "",
  edited: null,
  bio: Array.isArray(r.introductions) ? r.introductions.filter(Boolean) : [],
  awards: [],
  solo: [],
  group: [],
  language: r.language || "",
  raw: r,
});

export default function ManagerAboutLayout() {
  const [people, setPeople] = useState(null);
  const [reload, setReload] = useState(0);
  const [editItem, setEditItem] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    let alive = true;
    fetch("/api/about", { cache: "no-store", signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        if (!alive) return;
        const rows = Array.isArray(json) ? json : (json && json.data) || [];
        setPeople(rows.map(mapAboutRow));
      })
      .catch((err) => { if (alive && err && err.name !== "AbortError") setPeople([]); });
    return () => { alive = false; ctrl.abort(); };
  }, [reload]);
  const [view, setView] = useState("read");
  const [open, setOpen] = useState(null); // null = all open (read view)
  const [qe, setQe] = useState(null);
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState("all");
  const [fProfile, setFProfile] = useState("all");
  const [order, setOrder] = useState("manual");
  const [groupBy, setGroupBy] = useState(IS_ARTIST_SITE ? "none" : "initial");
  const { isCn } = useContext(LanguageContext);
  const [toast, setToast] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const pathname = usePathname() || "";
  const { meta } = useSiteMeta();
  const sections = getManagerSections(isCn, meta?.menu);

  const say = (m) => { setToast(m); window.clearTimeout(window.__t); window.__t = setTimeout(() => setToast(""), 2200); };
  // Show only the current language's rows (CN mode -> CN rows, else EN), like every other manager page.
  const pp = useMemo(() => filterByLanguage(people, isCn), [people, isCn]);

  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let l = pp.filter((p) => {
      const hay = [p.name, p.zh, p.place, p.based, p.edu, p.caption, ...p.bio, ...p.awards.flat(), ...p.solo.flat(), ...p.group.flat()].join(" ").toLowerCase();
      return (!ql || hay.includes(ql)) && (fStatus === "all" || p.status === fStatus) && (fProfile === "all" || (fProfile === "complete" ? complete(p) : !complete(p)));
    });
    const by = { az: (a, b) => a.name.localeCompare(b.name), za: (a, b) => b.name.localeCompare(a.name), old: (a, b) => a.born - b.born, new: (a, b) => b.born - a.born };
    return by[order] ? l.slice().sort(by[order]) : l;
  }, [pp, q, fStatus, fProfile, order]);

  const groups = useMemo(() => groupEntries(list, groupBy), [list, groupBy]);

  const isOpen = (id) => (view === "read" ? true : (open ? open.has(id) : false));

  const renderEntry = (p, i) => (
    <Entry key={p.id} p={p} i={i} open={isOpen(p.id)} qe={qe === p.id}
      onToggle={() => { const n = open ? new Set(open) : new Set(); if (n.has(p.id)) n.delete(p.id); else n.add(p.id); setOpen(n); }}
      onEdit={() => setEditItem(p.raw)}
      onDelete={() => { setPeople((prev) => prev.filter((x) => x.id !== p.id)); say("Entry deleted"); }}
      onQSave={() => { setQe(null); say("Biography saved"); }} onQCancel={() => setQe(null)} />
  );

  if (!people) return <div className="ed" style={{ padding: 48, fontFamily: "monospace" }}>Loading…</div>;

  return (
    <div className="ed">
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <ManagerNavDrawer sections={sections} open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname={pathname} />

      <div className="notice">
        <span className="cap">Profiles</span>
        <span className="bar"><i style={{ width: (list.length ? (list.filter(complete).length / list.length) * 100 : 0) + "%" }} /></span>
        <p><b style={{ fontWeight: 500 }}>{list.filter((p) => !complete(p)).length}</b> of {list.length} entries are incomplete — missing portraits appear as name plates.</p>
        <button onClick={() => setFProfile(fProfile === "incomplete" ? "all" : "incomplete")}>Show incomplete</button>
      </div>

      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ 03</span><span>Archive — About</span><span>关于</span></div>
            <h1>About<em>.</em></h1>
          </div>
          <div className="stats">
            <Link href="/manager/about/create" className="stat-new cap" title={isCn ? "新建" : "New"} aria-label={isCn ? "新建" : "New"}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v18M3 12h18" /></svg></Link>
            <span className="stat-sep" aria-hidden="true" />
            <div className="stat"><b>{pad(list.length)}</b><span className="cap">Entries</span></div>
            <div className="stat"><b>{pad(list.reduce((n, p) => n + p.solo.length + p.group.length, 0))}</b><span className="cap">Exhibitions</span></div>
            <div className="stat"><b>{pad(list.filter((p) => p.status === "Published").length)}</b><span className="cap">Published</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="crumb cap">Showing <b>{fStatus === "all" ? "All statuses" : fStatus}</b>{!IS_ARTIST_SITE && (<> · grouped <b>{groupBy === "initial" ? "A–Z" : groupBy}</b></>)}</div>
          <div className="btns">
            {!IS_ARTIST_SITE && <Link className="btn ghost" href="/manager/about/batch_edit" data-tip={tip("batch-edit", isCn)}>{isCn ? "批量编辑" : "Batch edit"}</Link>}
            <button className="btn ghost" onClick={() => say("Exported " + list.length + " entries")}>Export CSV</button>
            {!IS_ARTIST_SITE && <button className="btn" onClick={() => say("Reorder")}>Reorder</button>}
          </div>
        </section>

{!IS_ARTIST_SITE && (
        <section className="strip-wrap">
          <div className="cap">Index<br />by initial</div>
          <div className="strip">
            {INITIAL_LETTERS.map((L) => {
              const n = list.filter((p) => initialOf(p) === L).length;
              return <button key={L} className={n ? "" : "empty"} title={`${L} — ${n}`}><span className="b" data-n={n} style={{ "--h": Math.max(2, (n / Math.max(1, ...groups.map(([, items]) => items.length))) * 28) + "px" }} /><span className="yl">{L}</span></button>;
            })}
          </div>
        </section>
        )}

{!IS_ARTIST_SITE && (
        <section className="toolbar">
          <div className="trow r1">
            <div className="cell search"><label className="cap" htmlFor="q">Search</label><input id="q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Artist, biography, exhibition, caption…" autoComplete="off" /><span className="kbd">/</span></div>
            <div className="cell views">
              <button className={`vbtn cap ${view === "read" ? "on" : ""}`} onClick={() => { setView("read"); setOpen(null); }}>Read</button>
              <button className={`vbtn cap ${view === "index" ? "on" : ""}`} onClick={() => { setView("index"); setOpen(new Set()); }}>Index</button>
            </div>
            <div className="cell size"><span className="cap">Text</span><input type="range" min="15" max="21" step="1" defaultValue="17" /><span className="cap">M</span></div>
          </div>
          <div className="trow r2">
            <div className="cell"><label className="cap">Order</label><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="manual">Page order</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="old">Born — oldest</option><option value="new">Born — newest</option></select></div>
            {!IS_ARTIST_SITE && (<div className="cell"><label className="cap">Group</label><select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}><option value="initial">A–Z</option><option value="status">Status</option><option value="none">None</option></select></div>)}
            <div className="cell"><label className="cap">Status</label><select value={fStatus} onChange={(e) => setFStatus(e.target.value)}><option value="all">All statuses</option><option value="Published">Published</option><option value="Draft">Draft</option></select></div>
            <div className="cell"><label className="cap">Profile</label><select value={fProfile} onChange={(e) => setFProfile(e.target.value)}><option value="all">All entries</option><option value="complete">Complete</option><option value="incomplete">Incomplete</option></select></div>
            <div className="cell" style={{ justifyContent: "center" }}><button className="btn ghost" onClick={() => { setQ(""); setFStatus("all"); setFProfile("all"); setOrder("manual"); }}>Clear</button></div>
          </div>
        </section>
        )}

        <div>
          {IS_ARTIST_SITE ? (
            <div className="entries-flat">{list.map(renderEntry)}</div>
          ) : (
            groups.map(([k, items]) => (
              <section key={k} className="group open">
                <button className="ghead"><span className="gname">{k}</span><span className="gcount cap">{pad(items.length)} {items.length === 1 ? "entry" : "entries"} · {items.filter(complete).length} complete</span><span className="gline" /><span className="gplus" /></button>
                <div className="gbody">{items.map(renderEntry)}</div>
              </section>
            ))
          )}
        </div>
      </main>

      <QuickEditDrawer open={!!editItem} item={editItem} config={ABOUT_QE_CONFIG} isCn={isCn} onClose={() => setEditItem(null)} onSaved={() => setReload((n) => n + 1)} />
      <div className={`toast cap ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
}
