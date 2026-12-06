"use client";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { inLanguage } from "@/modules/manager/utils/languageRows";
import CloseButton from "@/components/buttons/CloseButton";
import Dropdown from "@/components/dropdowns/Dropdown";
import ManagerCard from "@/modules/manager/components/cards/ManagerCard";
import GridIcon from "@/components/icons/GridIcon";
import ListIcon from "@/components/icons/ListIcon";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";
import { archiveCompare } from "@/utils/archiveSort";
import { shouldHideArtistField } from "@/utils/artistUtils";
import { tip } from "@/utils/managerTooltip";
import QuickEditDrawer from "@/modules/manager/components/quickedit/QuickEditDrawer";

const LIST_VIEW_CSS = "/* ===== listView.css ===== */\n/* Collection list view — matches the reference exactly. Scoped under .lv-root. */\n.lv-root{--ease:cubic-bezier(.2,.8,.2,1);--rh:76px;--thw:64px;--cols:40px 56px var(--thw) minmax(0,1fr) 170px 150px 64px 112px 76px}\n.lv-root .cap{font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.18em;text-transform:uppercase}\n\n.lv-root .cols,.lv-root .rmain{display:grid;grid-template-columns:var(--cols);align-items:center}\n.lv-root .cols{height:40px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--mute)}\n.lv-root .cols>span{min-width:0;padding-right:16px;white-space:nowrap}\n.lv-root .cols .c-title{padding-left:20px}\n/* pin every cell to a fixed column so rows never drift from the header */\n.lv-root .cols>*:nth-child(1),.lv-root .rmain>*:nth-child(1){grid-column:1}\n.lv-root .cols>*:nth-child(2),.lv-root .rmain>*:nth-child(2){grid-column:2}\n.lv-root .cols>*:nth-child(3),.lv-root .rmain>*:nth-child(3){grid-column:3}\n.lv-root .cols>*:nth-child(4),.lv-root .rmain>*:nth-child(4){grid-column:4}\n.lv-root .cols>*:nth-child(5),.lv-root .rmain>*:nth-child(5){grid-column:5}\n.lv-root .cols>*:nth-child(6),.lv-root .rmain>*:nth-child(6){grid-column:6}\n.lv-root .cols>*:nth-child(7),.lv-root .rmain>*:nth-child(7){grid-column:7}\n.lv-root .cols>*:nth-child(8),.lv-root .rmain>*:nth-child(8){grid-column:8}\n.lv-root .cols>*:nth-child(9),.lv-root .rmain>*:nth-child(9){grid-column:9}\n\n.lv-root .row{position:relative;isolation:isolate;border-bottom:1px solid var(--line)}\n.lv-root .row:last-child{border-bottom:0}\n.lv-root .row::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--ink);transform:scaleY(0);transition:transform .35s var(--ease)}\n.lv-root .row:hover::before,.lv-root .row.open::before{transform:scaleY(1)}\n\n.lv-root .rmain{min-height:var(--rh);cursor:pointer}\n.lv-root .rmain>span{min-width:0;padding-right:16px}\n.lv-root .c-no{color:var(--mute);font-variant-numeric:tabular-nums;transition:color .2s}\n.lv-root .row:hover .c-no{color:var(--ink)}\n\n.lv-root .chk{width:14px;height:14px;border:1px solid var(--soft);position:relative;display:block;transition:background .2s,border-color .2s}\n.lv-root .chk.on{background:var(--ink);border-color:var(--ink)}\n.lv-root .chk.on::after{content:\"\";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid var(--paper);border-width:0 1px 1px 0;transform:rotate(45deg)}\n\n.lv-root .th{width:var(--thw);aspect-ratio:4/3;border:1px solid var(--line);background:var(--wash);position:relative;overflow:hidden;display:block;padding:0!important;transition:border-color .3s}\n.lv-root .row:hover .th{border-color:var(--ink)}\n.lv-root .th img{width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(1) contrast(1.06);transition:filter .6s,transform .8s var(--ease)}\n.lv-root .row:hover .th img{filter:none;transform:scale(1.08)}\n.lv-root .th.plate{background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(0,0,0,.05) 5px 6px),var(--paper)}\n.lv-root .th.plate::before{content:\"\";position:absolute;inset:3px;border:1px solid var(--line)}\n.lv-root .th.plate i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-family:var(--font-mono,monospace);font-size:8px;letter-spacing:.1em;color:var(--mute)}\n\n.lv-root .c-title{padding-left:20px;transition:transform .4s var(--ease)}\n.lv-root .row:hover .c-title{transform:translateX(6px)}\n.lv-root .c-title b{display:block;font-weight:400;font-size:17px;letter-spacing:-.015em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:relative;width:fit-content;max-width:100%;transition:font-weight .15s ease}\n.lv-root .c-title b::after{content:\"\";position:absolute;left:0;bottom:-2px;height:1px;width:100%;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .45s var(--ease)}\n.lv-root .row:hover .c-title b{font-weight:600;animation:lv-shake .45s var(--ease)}\n.lv-root .row:hover .c-title b::after{transform:scaleX(1)}\n@keyframes lv-shake{0%{transform:translateX(0)}25%{transform:translateX(-2px)}50%{transform:translateX(2px)}75%{transform:translateX(-1px)}100%{transform:translateX(0)}}\n.lv-root .c-title small{display:block;margin-top:5px;font-family:var(--font-mono,monospace);font-size:11px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.lv-root .c-title small em{font-style:normal;color:var(--ink)}\n\n.lv-root .c-type,.lv-root .c-series{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.lv-root .c-series{color:var(--mute)}\n.lv-root .c-year{font-family:var(--font-mono,monospace);font-size:12px;font-variant-numeric:tabular-nums}\n\n.lv-root .status{display:inline-flex;align-items:center;gap:7px;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase}\n.lv-root .status::before{content:\"\";width:6px;height:6px;border-radius:50%;background:var(--ink);border:1px solid var(--ink)}\n.lv-root .status.draft{color:var(--mute)}\n.lv-root .status.draft::before{background:transparent;border-color:var(--mute)}\n\n.lv-root .c-act{display:flex;align-items:center;justify-content:flex-end;gap:6px;padding-right:0!important}\n.lv-root .row .ib{width:34px;height:34px;display:grid;place-items:center;border:1px solid transparent;background:none;color:var(--ink);cursor:pointer;transition:.2s;opacity:0;transform:translateX(-6px)}\n.lv-root .ib svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.2}\n.lv-root .ib:hover{border-color:var(--ink);background:none;text-decoration:underline;text-underline-offset:3px}\n.lv-root .row:hover .c-act .ib,.lv-root .row.open .c-act .ib{opacity:1;transform:none}\n.lv-root .chev{width:9px;height:9px;border:solid var(--ink);border-width:0 1px 1px 0;transform:translateY(-3px) rotate(45deg);transition:transform .4s var(--ease);margin:0 8px 0 6px}\n.lv-root .row.open .chev{transform:translateY(2px) rotate(-135deg)}\n\n.lv-root .rdet{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--ease)}\n.lv-root .row.open .rdet{grid-template-rows:1fr}\n.lv-root .rdet-in{overflow:hidden;min-height:0}\n.lv-root .det{display:grid;grid-template-columns:280px minmax(0,1fr) auto;gap:36px;padding:10px 0 32px 96px;opacity:0;transform:translateY(-6px);transition:opacity .25s,transform .45s var(--ease)}\n.lv-root .row.open .det{opacity:1;transform:none;transition-delay:.1s}\n.lv-root .det-media{aspect-ratio:4/3;border:1px solid var(--line);position:relative;overflow:hidden;background:var(--paper)}\n.lv-root .det-media img{width:100%;height:100%;object-fit:cover;filter:grayscale(1);transition:filter .6s}\n.lv-root .det-media:hover img{filter:none}\n.lv-root .det dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 28px;align-content:start}\n.lv-root .det dt{color:var(--mute);font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase}\n.lv-root .det dd{margin-top:6px;font-size:14px;line-height:1.5}\n.lv-root .det .full{grid-column:1/-1}\n.lv-root .det-act{display:flex;flex-direction:column;gap:8px;align-items:stretch}\n\n.lv-root .plate{position:absolute;inset:0;padding:20px;display:flex;flex-direction:column;justify-content:space-between;background:repeating-linear-gradient(135deg,transparent 0 9px,rgba(0,0,0,.035) 9px 10px),var(--paper)}\n.lv-root .plate::before{content:\"\";position:absolute;inset:10px;border:1px solid var(--line);pointer-events:none}\n.lv-root .plate .pt,.lv-root .plate .pb{position:relative;display:flex;justify-content:space-between;color:var(--mute)}\n.lv-root .plate h4{position:relative;font-weight:300;font-size:26px;letter-spacing:-.035em;line-height:1.05;max-width:90%;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\n\n.lv-root .btn{font-family:var(--font-mono,monospace);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;padding:11px 18px;border:1px solid transparent;transition:.2s;white-space:nowrap;text-align:center;text-decoration:none;display:inline-block;background:none;color:var(--ink);cursor:pointer}\n.lv-root .btn:hover{background:none;color:var(--ink);text-decoration:underline;text-underline-offset:3px;border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\n.lv-root .btn.solid{background:transparent;color:var(--ink);border-color:transparent}\n.lv-root .btn.ghost{border-color:transparent}\n.lv-root .btn.ghost:hover{text-decoration:underline;text-underline-offset:3px;background:none;color:var(--ink);border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\n\n@media (prefers-reduced-motion:reduce){.lv-root *{animation:none!important;transition:none!important}}";

const EXCEL_BTN_CSS = "\n@media (max-width:720px){ .btn-excel{display:none} }";


const HIDE_ARTIST = shouldHideArtistField();

// ===== HELPERS (pure) =====================================================

/** Read a field that is either a string key or a { en, cn } object. */
function pick(row, field, isCn) {
  if (field == null) return "";
  if (typeof field === "object") {
    const v = row?.[field[isCn ? "cn" : "en"]] ?? row?.[field.en] ?? row?.[field.cn];
    return v == null ? "" : v;
  }
  const v = row?.[field];
  return v == null ? "" : v;
}

function words(v) {
  return typeof v === "string" ? v.trim() : String(v ?? "").trim();
}

function rowId(row) {
  const v = row?.id ?? row?._id;
  return v == null ? "" : String(v);
}

/** DB row -> the card shape ManagerCard / CollectionListRow expect. */
function normalizeRow(cfg, row, i, isCn) {
  const title = words(pick(row, cfg.primaryField, isCn)) || "Untitled";
  const yearMatch = String(row?.year ?? "").match(/\d{4}/);
  const order = row?.order;
  const ord =
    order && typeof order === "object"
      ? order.artist_page_order ?? null
      : order ?? null;
  return {
    __raw: row,
    id: rowId(row) || String(i),
    no: String(i + 1).padStart(3, "0"),
    title,
    artist: words(pick(row, "artist", isCn)),
    type: words(pick(row, "type", isCn)) || words(row?.medium),
    series: words(row?.series) || words(pick(row, cfg.subtitleField, isCn)),
    year: yearMatch ? Number(yearMatch[0]) : 0,
    cover: cfg.coverField ? words(pick(row, cfg.coverField, isCn)) : "",
    dims: words(row?.size),
    duration: words(row?.duration),
    notes: words(row?.notes) || words(row?.summary) || words(row?.description),
    status: row?.sold ? "Sold" : "Available",
    ord: ord === null || ord === "" ? null : ord,
    order: order ?? null,
  };
}

function langPass(row, isCn, langField) {
  if (!langField) return true; // collection has no language scope -> show all
  return inLanguage(row, isCn);
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
const FIELD_LABELS = {
  type: { en: "Type", cn: "类型" },
  series: { en: "Series", cn: "系列" },
  year: { en: "Year", cn: "年份" },
  artist: { en: "Artist", cn: "艺术家" },
  medium: { en: "Medium", cn: "媒介" },
  venue: { en: "Venue", cn: "场地" },
  status: { en: "Status", cn: "状态" },
  sold: { en: "Sold", cn: "已售" },
  tag: { en: "Tag", cn: "标签" },
  category: { en: "Category", cn: "分类" },
  author: { en: "Author", cn: "作者" },
  tag_source: { en: "Source", cn: "来源" },
};

// ===== COMPONENT ==========================================================

export default function ManagerCollectionLayout({ config, modes }) {
  const cfg = useMemo(() => config || {}, [config]);
  if (!cfg.api) throw new Error("ManagerCollectionLayout requires config.api");

  // View modes for THIS page, set here in the page (not buried in the config):
  //   ["list"]         -> list only (no image grid)
  //   ["grid"]         -> image grid only (no list)
  //   ["grid","list"]  -> both, with the grid/list toggle
  const availableModes = modes || cfg.modes || ["grid", "list"];
  const hasTwoModes = availableModes.length > 1;

  const { isCn } = useContext(LanguageContext);
  const { meta } = useSiteMeta();
  const pathname = usePathname() || "";
  const sections = getManagerSections(isCn, meta?.menu);

  const [rows, setRows] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [view, setView] = useState(() => {
    const d = cfg.cardView?.defaultMode === "grid" ? "grid" : "list";
    return availableModes.includes(d) ? d : availableModes[0];
  });
  const [q, setQ] = useState("");
  const [order, setOrder] = useState(cfg.defaultSortOption || "site");
  const [groupBy, setGroupBy] = useState(cfg.groupBy?.default || "none");
  const [filterVals, setFilterVals] = useState({});
  const [coverFilter, setCoverFilter] = useState("all");
  const [open, setOpen] = useState(new Set());
  const [closed, setClosed] = useState(new Set());
  const [reorder, setReorder] = useState(false);
  const [lb, setLb] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const [quickItem, setQuickItem] = useState(null); // raw row open in the quick-edit drawer
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const dragId = useRef(null);
  const orderSnapshot = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch(cfg.api, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        const arr = Array.isArray(data) ? data : data?.data ?? data?.rows ?? [];
        if (alive) setRows(arr);
      })
      .catch(() => { if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, [cfg.api, reload]);

  const say = (m) => { setToast(m); if (timerRef.current) clearTimeout(timerRef.current); timerRef.current = setTimeout(() => setToast(""), 2200); };

  const works = useMemo(() => {
    if (!rows) return [];
    return rows
      .filter((r) => langPass(r, isCn, cfg.languageField))
      .map((r, i) => normalizeRow(cfg, r, i, isCn));
  }, [rows, isCn, cfg]);

  // Filters come from the simple `filterFields` list in the page when present,
  // otherwise from the richer `filters` objects in the config.
  const filterDefs = useMemo(() => {
    if (Array.isArray(cfg.filterFields)) {
      return cfg.filterFields.map((field) => ({
        field,
        label: FIELD_LABELS[field] || { en: cap(String(field).replace(/_/g, " ")), cn: cap(String(field).replace(/_/g, " ")) },
        allLabel: { en: "All", cn: "全部" },
      }));
    }
    return cfg.filters || [];
  }, [cfg]);

  const filterOptions = useMemo(() => {
    const out = {};
    filterDefs.forEach((f) => {
      const vals = [...new Set(works.map((w) => {
        const v = pick(w.__raw, f.field, isCn);
        return f.format ? f.format(v) : words(v);
      }).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
      out[f.field] = [{ value: "all", label: f.allLabel }, ...vals.map((v) => ({ value: String(v), label: String(v) }))];
    });
    return out;
  }, [works, filterDefs, isCn]);

  const groupOptions = (cfg.groupBy?.options || []).map((o) => ({ value: o.value, label: o.label }));
  const sortOptions = cfg.sortOptions || [
    { value: "site", label: { en: "Site order", cn: "前台顺序" } },
    { value: "new", label: { en: "Year — newest", cn: "年份 — 新到旧" } },
    { value: "old", label: { en: "Year — oldest", cn: "年份 — 旧到新" } },
    { value: "az", label: { en: "Title A–Z", cn: "标题 A–Z" } },
  ];

  const ql = q.trim().toLowerCase();
  const filtered = works.filter((w) =>
    (!ql || [w.title, w.artist, w.type, w.series, String(w.year), w.no].join(" ").toLowerCase().includes(ql)) &&
    Object.entries(filterVals).every(([k, v]) => !v || v === "all" || String(w.__raw?.[k] ?? "") === String(v)) &&
    (coverFilter === "all" || (coverFilter === "with" ? Boolean(w.cover) : !w.cover))
  );

  const by = {
    site: archiveCompare,
    new: (a, b) => (b.year || 0) - (a.year || 0) || a.no.localeCompare(b.no),
    old: (a, b) => (a.year || 0) - (b.year || 0) || a.no.localeCompare(b.no),
    az: (a, b) => String(a.title).localeCompare(String(b.title)),
  };
  // A sort option with `field` sorts by that raw field (direction); otherwise
  // fall back to the fixed comparators in `by`.
  const sortOpt = (cfg.sortOptions || []).find((o) => o.value === order);
  let sorter = by[order] || null;
  if (sortOpt && sortOpt.field) {
    const dir = sortOpt.direction === "desc" ? -1 : 1;
    sorter = (a, b) => dir * String(pick(a.__raw, sortOpt.field, isCn)).localeCompare(String(pick(b.__raw, sortOpt.field, isCn)));
  }
  const list = cfg.sortRows ? [...filtered].sort(cfg.sortRows) : (sorter ? [...filtered].sort(sorter) : filtered);

  const gm = new Map();
  list.forEach((w) => {
    let k = "All";
    if (groupBy !== "none") {
      const opt = (cfg.groupBy?.options || []).find((o) => o.value === groupBy);
      if (opt?.kind === "letter") k = (w.title || "?").charAt(0).toUpperCase();
      else k = String(pick(w.__raw, opt?.field || groupBy, isCn) || w[opt?.field || groupBy] || w.title || "—");
    }
    if (!gm.has(k)) gm.set(k, []);
    gm.get(k).push(w);
  });
  const groups = [...gm.entries()];

  const yearCounts = (() => {
    const m = new Map();
    works.forEach((w) => { if (w.year) m.set(w.year, (m.get(w.year) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[0] - a[0]);
  })();
  const maxYearCount = Math.max(1, ...yearCounts.map(([, n]) => n));
  const covers = list.filter((w) => w.cover);
  const withCover = covers.length;
  const years = new Set(list.map((w) => w.year).filter(Boolean)).size;

  const toggleOpen = (id) => setOpen((s) => (s.has(id) ? new Set() : new Set([id])));
  const toggleGroup = (k) => setClosed((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const lbNav = (dir) => { const n = covers.length; if (!n || !lb) return; const i = covers.findIndex((w) => w.id === lb.id); setLb(covers[(i + dir + n) % n]); };

  const setFilter = (field, value) => setFilterVals((p) => ({ ...p, [field]: value }));
  const clearFilters = () => { setQ(""); setFilterVals({}); setCoverFilter("all"); };

  const doExport = () => {
    if (cfg.exportFn) { cfg.exportFn(list.map((w) => w.__raw), isCn); say("Exported " + list.length); }
    else {
      const cols = ["no", "title", "artist", "type", "series", "year", "cover"];
      const qq = (v) => "\"" + String(v ?? "").replace(/"/g, "\"\"") + "\"";
      const csv = [cols.join(","), ...list.map((w) => cols.map((c) => qq(w[c])).join(","))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
      a.download = "export.csv"; a.click(); say("Exported " + list.length);
    }
  };

  const removeWork = async (id) => {
    setSaving(true);
    try {
      const res = await fetch(cfg.api + "/" + id, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      setRows((prev) => (prev || []).filter((r) => rowId(r) !== String(id)));
      setConfirmDel(null); say("Deleted");
    } catch (err) { say("Delete failed — " + (err?.message || "offline")); setConfirmDel(null); }
    finally { setSaving(false); }
  };

  const saveOrder = async () => {
    setSaving(true);
    const orderedIds = works.map((w) => String(w.id));
    try {
      const res = await fetch(cfg.api + "/reorder", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ orderedIds }) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      setReorder(false); say("Order saved");
    } catch { if (orderSnapshot.current) setRows(orderSnapshot.current); setReorder(false); say("Reorder failed — order restored"); }
    finally { setSaving(false); }
  };

  const onDropCard = (targetId) => {
    const from = dragId.current; if (!from || from === targetId) return;
    setRows((prev) => {
      const arr = [...(prev || [])];
      const fi = arr.findIndex((x) => rowId(x) === String(from));
      const ti = arr.findIndex((x) => rowId(x) === String(targetId));
      if (fi < 0 || ti < 0) return arr;
      const [moved] = arr.splice(fi, 1); arr.splice(ti, 0, moved); return arr;
    });
  };

  useEffect(() => {
    if (!reorder) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [reorder]);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
      if (lb) { if (e.key === "Escape") { setLb(null); return; } if (e.key === "ArrowLeft") { lbNav(-1); return; } if (e.key === "ArrowRight") { lbNav(1); return; } }
      if (typing) return;
      if (e.key === "/") { e.preventDefault(); document.getElementById("q")?.focus(); }
      if (hasTwoModes && e.key.toLowerCase() === "g") setView((v) => (v === "grid" ? "list" : "grid"));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- lbNav is covered by lb+covers; hasTwoModes is stable (derived from props)
  }, [lb, covers]);

  const hasActiveFilter = Boolean(ql) || Object.values(filterVals).some((v) => v && v !== "all") || coverFilter !== "all";
  const noun = cfg.itemNoun?.[isCn ? "cn" : "en"] || cfg.noun?.[isCn ? "cn" : "en"] || "item";
  const t = (x) => (typeof x === "string" ? x : x?.[isCn ? "cn" : "en"] || x?.en || "");

  if (loadError) return <div className="ed" style={{ padding: 80, textAlign: "center" }}><b style={{ display: "block", fontWeight: 300, fontSize: 40 }}>{isCn ? "加载失败" : "Load failed"}</b><button className="btn" onClick={() => setReload((n) => n + 1)}>{isCn ? "重试" : "Retry"}</button></div>;
  if (!rows) return <div className="ed" style={{ padding: 48, fontFamily: "monospace" }}>{isCn ? "加载中…" : "Loading…"}</div>;


  const createHref = cfg.createHref;

  return (
    <div className="ed">
      <ManagerTopBar onMenu={() => setNavOpen(true)} />

      {cfg.coverField && (
        <div className="notice">
          <span className="cap">{isCn ? "封面" : "Covers"}</span>
          <span className="bar"><i style={{ width: (list.length ? (withCover / list.length) * 100 : 0) + "%" }} /></span>
          <p><b style={{ fontWeight: 500 }}>{list.length - withCover}</b>{isCn ? " 条（共 " + list.length + " 条）没有封面。" : " of " + list.length + " have no cover."}</p>
          <button onClick={() => setCoverFilter((c) => (c === "without" ? "all" : "without"))} data-tip={tip("missing-covers", isCn)}>{isCn ? "显示缺失封面" : "Show missing covers"}</button>
        </div>
      )}

      <main className="page">
        <section className="head">
          <div>
            <div className="eyebrow cap"><span>№ {cfg.key || "—"}</span><span>{isCn ? "档案" : "Archive"}</span><span>{t(cfg.title)}</span></div>
            <h1>{t(cfg.title)}<em>.</em></h1>
          </div>
          <div className="stats">
            {createHref ? <Link href={createHref} className="stat-new cap" data-tip={tip("new", isCn)} aria-label={isCn ? "新建" : "New"}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v18M3 12h18" /></svg></Link> : null}
            <span className="stat-sep" aria-hidden="true" />
            <div className="stat"><b>{list.length}</b><span className="cap">{isCn ? "显示" : "Shown"}</span></div>
            <div className="stat"><b>{withCover}</b><span className="cap">{isCn ? "有封面" : "With cover"}</span></div>
            <div className="stat"><b>{years}</b><span className="cap">{isCn ? "年份" : "Years"}</span></div>
          </div>
        </section>

        <section className="actions">
          <div className="crumb cap">
            {isCn ? "显示" : "Showing"} <b>{Object.keys(filterVals).map((k) => filterVals[k] && filterVals[k] !== "all" ? filterVals[k] : null).filter(Boolean).join(" · ") || (isCn ? "全部" : "All")}</b>
          </div>
          <div className="btns">
            {cfg.excelEditHref && <Link className="btn ghost btn-excel" href={cfg.excelEditHref} data-tip={tip("excel-edit", isCn)}>{isCn ? "Excel 编辑" : "Excel edit"}</Link>}
            {cfg.batchEditHref && <Link className="btn ghost" href={cfg.batchEditHref} data-tip={tip("batch-edit", isCn)}>{isCn ? "批量编辑" : "Batch edit"}</Link>}
            {cfg.linkCheckHref && <Link className="btn ghost" href={cfg.linkCheckHref}>{isCn ? "链接体检" : "Link check"}</Link>}
            <button className="btn ghost" onClick={doExport} data-tip={tip("export-csv", isCn)}>{isCn ? "导出 CSV" : "Export CSV"}</button>
            {cfg.orderKey && (
              <button className={reorder ? "btn on" : "btn"} disabled={!reorder && hasActiveFilter} onClick={() => { if (reorder) { setReorder(false); if (orderSnapshot.current) setRows(orderSnapshot.current); } else { orderSnapshot.current = rows; setOrder("manual"); setGroupBy("none"); setReorder(true); say("Reorder mode"); } }}>{isCn ? "重排" : "Reorder"}</button>
            )}
          </div>
        </section>

        {yearCounts.length > 0 && (
          <section className="strip-wrap">
            <div className="cap">{isCn ? "按年份分布" : "Distribution by year"}</div>
            <div className="strip">
              {yearCounts.map(([y, n]) => (
                <button key={y} title={y + " — " + n} onClick={() => { setFilter("year", String(y)); setGroupBy("year"); }}>
                  <span className="b" data-n={n} style={{ "--h": (n / maxYearCount) * 60 + "px" }} />
                  <span className="yl">{y}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="toolbar">
          <div className="trow r1">
            <div className="cell search">
              <label className="cap" htmlFor="q">{isCn ? "搜索" : "Search"}</label>
              <input id="q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(cfg.searchPlaceholder) || (isCn ? "搜索…" : "Search…")} autoComplete="off" />
              <span className="kbd">/</span>
            </div>
            {hasTwoModes && (
              <div className="cell views">
                <button className={"vbtn" + (view === "grid" ? " on" : "")} onClick={() => setView("grid")} aria-label={isCn ? "网格" : "Grid"} title={isCn ? "网格" : "Grid"}><GridIcon /></button>
                <button className={"vbtn" + (view === "list" ? " on" : "")} onClick={() => setView("list")} aria-label={isCn ? "列表" : "List"} title={isCn ? "列表" : "List"}><ListIcon /></button>
              </div>
            )}
          </div>
          <div className="trow r2">
            {sortOptions.length > 1 && <Dropdown isCn={isCn} label={isCn ? "排序" : "Order"} dataTip={tip("sort", isCn)} value={order} onChange={setOrder} options={sortOptions} />}
            {groupOptions.length > 0 && <Dropdown isCn={isCn} label={t(cfg.groupBy?.caption) || (isCn ? "分组" : "Group")} dataTip={tip("group", isCn)} value={groupBy} onChange={setGroupBy} options={[{ value: "none", label: cfg.groupBy?.allLabel || { en: "None", cn: "无" } }, ...groupOptions]} />}
            {filterDefs.map((f) => (
              <Dropdown key={f.field} dataTip={tip("filter", isCn)} isCn={isCn} label={f.label ? t(f.label) : (t(f.allLabel) || cap(f.field)).replace(/\s*:\s*All$/i, "").replace(/：全部$/, "")} value={filterVals[f.field] || "all"} onChange={(v) => setFilter(f.field, v)} options={filterOptions[f.field] || [{ value: "all", label: { en: "All", cn: "全部" } }]} />
            ))}
            {cfg.coverField && <Dropdown isCn={isCn} label={isCn ? "封面" : "Cover"} dataTip={tip("cover", isCn)} value={coverFilter} onChange={setCoverFilter} options={[{ value: "all", label: { en: "All", cn: "全部" } }, { value: "with", label: { en: "With cover", cn: "有封面" } }, { value: "without", label: { en: "Without cover", cn: "无封面" } }]} />}
            <div className="cell" style={{ justifyContent: "center" }}><button className="btn ghost" onClick={clearFilters}>{isCn ? "清除" : "Clear"}</button></div>
          </div>
        </section>

        <style dangerouslySetInnerHTML={{ __html: LIST_VIEW_CSS + EXCEL_BTN_CSS }} />
        <div className="lv-root">
          {view === "list" && (
            <div className="cols cap"><span><span className="chk" /></span><span className="c-no">{isCn ? "编号" : "No."}</span><span /><span className="c-title">{isCn ? "标题" : "Title"}</span><span>{isCn ? "类型" : "Type"}</span><span>{isCn ? "年份" : "Year"}</span><span>{isCn ? "状态" : "Status"}</span><span /></div>
          )}
          {list.length === 0 ? (
            <div className="empty-state">
              <b>{t(cfg.emptyMessage) || (isCn ? "没有记录" : "Nothing found.")}</b>
              <span className="cap">{isCn ? "调整搜索或筛选" : "Adjust search or filters"}</span>
              <div style={{ marginTop: "18px", display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                {createHref ? <Link className="btn solid" href={createHref} data-tip={tip("new", isCn)}>{isCn ? "+ 新建" : "+ New"}</Link> : null}
                <button type="button" className="btn ghost" onClick={() => window.dispatchEvent(new Event("open-manager-guide"))}>{isCn ? "查看本页指南" : "View guide"}</button>
              </div>
            </div>
          ) : groups.map(([k, items]) => (
            <section key={k} className={"group" + (closed.has(k) ? "" : " open")}>
              <button className="ghead" onClick={() => toggleGroup(k)}>
                <span className="gname">{k}</span>
                <span className="gcount cap">{String(items.length).padStart(2, "0")} {noun} · {items.filter((w) => w.cover).length} {isCn ? "有封面" : "cover"}</span>
                <span className="gline" /><span className="gplus" />
              </button>
              <div className="gbody">
                <div className={"grid" + (view === "list" ? " list" : "") + (reorder ? " reorder" : "")}>
                  {items.map((w) => view === "list"
                    ? <CollectionListRow key={w.id} w={w} isCn={isCn} reorder={reorder} open={open.has(w.id)} onToggle={() => toggleOpen(w.id)} onEdit={() => setQuickItem(w.__raw)} onDelete={() => setConfirmDel(w)} onDragStart={(e, id) => { dragId.current = id; e.dataTransfer.effectAllowed = "move"; }} onDragOver={() => {}} onDrop={onDropCard} />
                    : <ManagerCard variant="compact" cardView={cfg.cardView} key={w.id} w={w} isCn={isCn} reorder={reorder} onDragStart={(e, id) => { dragId.current = id; e.dataTransfer.effectAllowed = "move"; }} onDragOver={() => {}} onDrop={onDropCard} open={open.has(w.id)} onToggle={() => toggleOpen(w.id)} onZoom={() => w.cover && setLb(w)} onEdit={() => setQuickItem(w.__raw)} onQuickEdit={() => setQuickItem(w.__raw)} onDelete={() => setConfirmDel(w)} />
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>

      {confirmDel && (
        <>
          <div className="scrim show" onClick={() => setConfirmDel(null)} />
          <aside className="drawer show">
            <div className="dhead"><span className="cap">{isCn ? "删除" : "Delete"}</span><CloseButton onClick={() => setConfirmDel(null)} /></div>
            <div className="dbody"><h2>{isCn ? "删除？" : "Delete?"}</h2><p>{isCn ? "从档案中删除，无法撤销。" : "Delete from the archive. This cannot be undone."}</p></div>
            <div className="dfoot"><div className="btns"><button className="btn ghost" onClick={() => setConfirmDel(null)}>{isCn ? "取消" : "Cancel"}</button><button className="btn solid" disabled={saving} onClick={() => removeWork(confirmDel.id)}>{saving ? (isCn ? "删除中…" : "Deleting…") : (isCn ? "删除" : "Delete")}</button></div></div>
          </aside>
        </>
      )}

      <QuickEditDrawer
        open={!!quickItem}
        item={quickItem}
        config={cfg}
        isCn={isCn}
        onClose={() => setQuickItem(null)}
        onSaved={() => setReload((n) => n + 1)}
      />
      <ManagerNavDrawer sections={sections} open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname={pathname} />
      <div className={"toast cap" + (toast ? " show" : "")}>{toast}</div>

      {reorder && (
        <div className="dock show">
          <span className="cap">{isCn ? "排序模式 — 拖动调整" : "Reorder mode — drag to move"}</span>
          <div style={{ display: "flex", gap: 6 }}><button className="btn ghost" onClick={() => { setReorder(false); if (orderSnapshot.current) setRows(orderSnapshot.current); }}>{isCn ? "取消" : "Cancel"}</button><button className="btn" disabled={saving} onClick={saveOrder}>{saving ? (isCn ? "保存中…" : "Saving…") : (isCn ? "完成" : "Done")}</button></div>
        </div>
      )}

      {lb && (
        <div className="lb show" onClick={(e) => e.target === e.currentTarget && setLb(null)}>
          <CloseButton onClick={() => setLb(null)} color="#fff" size={44} style={{ position: "fixed", top: 18, right: 18, zIndex: 9999 }} />
          <div className="stage"><img src={lb.cover} alt={lb.title} /></div>
        </div>
      )}
    </div>
  );
}


// ============================================================
// LIST-VIEW ROW — merged from CollectionListRow (belongs to this layout)
// ============================================================
const T = (isCn, en, cn) => (isCn ? cn : en);

/**
 * CollectionListRow — editorial table row (list view).
 * Markup matches the reference exactly; the only added behaviour is the
 * hover underline + bold + shake on the title (from listView.css).
 */
function CollectionListRow({ w, isCn, open, onToggle, onEdit, onDelete, reorder, onDragStart, onDragOver, onDrop }) {
  const status = w.status || (w.sold ? "Sold" : "Available");
  return (
    <article className={"row" + (open ? " open" : "")} data-id={w.id} draggable={reorder}
      onDragStart={(e) => onDragStart && onDragStart(e, w.id)}
      onDragOver={(e) => { if (reorder) e.preventDefault(); onDragOver && onDragOver(w.id); }}
      onDrop={(e) => { if (reorder) { e.preventDefault(); onDrop && onDrop(w.id); } }}>
      <div className="rmain" onClick={onToggle}>
        <span><span className="chk" /></span>
        <span className="c-no cap">{w.no}</span>
        {w.cover
          ? <span className="th"><img src={w.cover} alt={w.title} loading="lazy" /></span>
          : <span className="th plate"><i>{w.no}</i></span>}
        <span className="c-title">
          <b>{w.title || T(isCn, "无标题", "Untitled")}</b>
          <small>{HIDE_ARTIST ? <>LM-{w.no}{w.duration ? " · " + w.duration : ""}</> : <><em>{w.artist}</em> · LM-{w.no}{w.duration ? " · " + w.duration : ""}</>}</small>
        </span>
        <span className="c-type">{w.type}</span>
        <span className="c-series">{w.series}</span>
        <span className="c-year">{w.year}</span>
        <span className="c-status"><span className={"status" + (status === "Draft" ? " draft" : "")}>{status}</span></span>
        <span className="c-act">
          <button className="ib" title={T(isCn, "编辑", "Edit")} onClick={(e) => { e.stopPropagation(); onEdit && onEdit(w); }}><svg viewBox="0 0 16 16"><path d="M10.5 2.5l3 3L5 14H2v-3z M9 4l3 3" /></svg></button>
          <i className="chev" />
        </span>
      </div>
      <div className="rdet"><div className="rdet-in"><div className="det">
        <div className="det-media">
          {w.cover
            ? <img src={w.cover} alt={w.title} loading="lazy" />
            : <div className="plate"><span className="mk tl" /><span className="mk tr" /><span className="mk bl" /><span className="mk br" /><div className="pt cap"><span>Plate {w.no}</span><span>{w.year}</span></div><h4>{w.title || "Untitled"}</h4><div className="pb cap"><span>{w.type}</span><span>No cover</span></div></div>}
        </div>
        <dl>
          {!HIDE_ARTIST && <div><dt>{T(isCn, "艺术家", "Artist")}</dt><dd>{w.artist}</dd></div>}
          <div><dt>{T(isCn, "类型", "Type")}</dt><dd>{w.type}</dd></div>
          <div><dt>{T(isCn, "系列", "Series")}</dt><dd>{w.series}</dd></div>
          <div><dt>{T(isCn, "年份", "Year")}</dt><dd>{w.year}</dd></div>
          <div><dt>{T(isCn, "尺寸", "Dimensions")}</dt><dd>{w.dims || "—"}</dd></div>
          <div><dt>{T(isCn, "时长", "Duration")}</dt><dd>{w.duration || "—"}</dd></div>
          <div className="full"><dt>{T(isCn, "备注", "Notes")}</dt><dd>{w.notes || "—"}</dd></div>
        </dl>
        <div className="det-act">
          <button className="btn solid" onClick={(e) => { e.stopPropagation(); onEdit && onEdit(w); }}>{T(isCn, "编辑", "Edit")}</button>
          <button className="btn ghost" onClick={(e) => { e.stopPropagation(); onDelete && onDelete(w); }}>{T(isCn, "删除", "Delete")}</button>
        </div>
      </div></div></div>
    </article>
  );
}
