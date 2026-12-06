"use client";

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";
import ManagerTopBar from "@/modules/manager/components/nav/ManagerTopBar";
import ManagerNavDrawer from "@/modules/manager/components/nav/ManagerNavDrawer";
import ManagerExcelEditLayout from "@/modules/manager/components/layouts/ManagerExcelEditLayout";
import { ARTWORK_EXCEL_COLUMNS } from "@/modules/manager/utils/artworkExcelColumns";
import { shouldHideArtistField } from "@/utils/artistUtils";
import { filterByLanguage } from "@/modules/manager/utils/languageRows";

/**
 * /manager/artwork/excel — the "Excel edit" spreadsheet view.
 *
 * One grid, one column spec (artworkExcelColumns). Edits land in a local draft;
 * useAutoSave (inside ManagerExcelEditLayout) commits the draft every 2/5/10
 * minutes — the interval the user picks in the header. Desktop-only entry:
 * the list page hides its "Excel 编辑" button on narrow screens.
 */
export default function ArtworkExcelEditPage() {
  const { isCn } = useContext(LanguageContext);
  const { meta } = useSiteMeta();
  const pathname = usePathname() || "";
  const sections = getManagerSections(isCn, meta?.menu);

  const [rows, setRows] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [draft, setDraft] = useState({});
  const [minutes, setMinutes] = useState(5);
  const [navOpen, setNavOpen] = useState(false);
  const [sortBy, setSortBy] = useState("year");

  const draftRef = useRef(draft);
  useEffect(() => { draftRef.current = draft; }, [draft]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/artwork", { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        if (!cancelled) setRows((Array.isArray(json) ? json : json.data) || []);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const fields = useMemo(
    () => ARTWORK_EXCEL_COLUMNS
      .filter((c) => !(c.key === "artist" && shouldHideArtistField()))
      .map((c) => ({
        key: c.key,
        type: c.type,
        options: c.options,
        label: isCn ? c.label.cn : c.label.en,
      })),
    [isCn]
  );

  const tableRows = useMemo(
    () => filterByLanguage(rows || [], isCn).map((r) => {
      const id = r.id ?? r._id;
      const o = { ...r, ...(draft[id] || {}) };
      o.id = id;
      o.sold = o.sold === true || o.sold === "true" ? "true" : o.sold === false || o.sold === "false" ? "false" : "";
      return o;
    }),
    [rows, isCn, draft]
  );

  const sortOptions = [
    { value: "year", label: isCn ? "年份 · 新到旧" : "Year · newest" },
    { value: "title", label: isCn ? "标题 A–Z" : "Title A–Z" },
    { value: "type", label: isCn ? "类型" : "Type" },
    { value: "series", label: isCn ? "系列" : "Series" },
  ];

  const sortedRows = useMemo(() => {
    const arr = [...tableRows];
    const by = {
      title: (a, b) => String(a.title || "").localeCompare(String(b.title || "")),
      year: (a, b) => (Number(b.year) || 0) - (Number(a.year) || 0),
      type: (a, b) => String(a.type || "").localeCompare(String(b.type || "")),
      series: (a, b) => String(a.series || "").localeCompare(String(b.series || "")),
    };
    return arr.sort(by[sortBy] || by.year);
  }, [tableRows, sortBy]);

  const onChange = useCallback((id, key, value) => {
    setDraft((d) => {
      const cur = { ...(d[id] || {}) };
      cur[key] = key === "sold" ? String(value) : value;
      return { ...d, [id]: cur };
    });
  }, []);

  const dirty = Object.keys(draft).length > 0;

  const onSave = useCallback(async () => {
    const snap = draftRef.current;
    const ids = Object.keys(snap);
    if (!ids.length) return;
    for (const id of ids) {
      const patch = {};
      for (const [k, v] of Object.entries(snap[id] || {})) {
        patch[k] = k === "sold" ? v === "true" : v;
      }
      try {
        const res = await fetch("/api/artwork/" + id, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Origin: window.location.origin },
          body: JSON.stringify(patch),
        });
        if (!res.ok) continue; // keep dirty on failure — autosave retries
        setDraft((d) => { const n = { ...d }; delete n[id]; return n; });
      } catch {
        /* keep dirty */
      }
    }
  }, []);

  return (
    <div className="ed">
      <ManagerTopBar onMenu={() => setNavOpen(true)} />
      <main className="page" style={{ padding: "28px 36px" }}>
        {loadError ? (
          <div style={{ padding: 60, textAlign: "center" }}>
            <b style={{ display: "block", fontWeight: 300, fontSize: 40 }}>{isCn ? "加载失败" : "Load failed"}</b>
          </div>
        ) : rows === null ? (
          <div style={{ padding: 48, fontFamily: "monospace" }}>{isCn ? "加载中…" : "Loading…"}</div>
        ) : (
          <ManagerExcelEditLayout
            title={(isCn ? "作品 · Excel 编辑" : "Artwork · Excel Edit") + " · " + sortedRows.length}
            fields={fields}
            rows={sortedRows}
            sortBy={sortBy}
            sortOptions={sortOptions}
            onSortChange={setSortBy}
            onChange={onChange}
            onSave={onSave}
            dirty={dirty}
            minutes={minutes}
            onMinutesChange={setMinutes}
          />
        )}
      </main>
      <ManagerNavDrawer sections={sections} open={navOpen} onClose={() => setNavOpen(false)} isCn={isCn} pathname={pathname} />
    </div>
  );
}
