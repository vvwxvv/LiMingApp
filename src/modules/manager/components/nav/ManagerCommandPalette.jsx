"use client";

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";

/**
 * ManagerCommandPalette — a Cmd/Ctrl+K "help bar" over the manager.
 *
 * One box searches everything you can do: quick actions and every manager
 * page. Enter jumps; Esc closes. No AI — just a fast, indexed way to get
 * somewhere without hunting the menu.
 */
export default function ManagerCommandPalette() {
  const { isCn } = useContext(LanguageContext);
  const router = useRouter();
  const { meta } = useSiteMeta({ pageLoad: false });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const acts = isCn ? "动作" : "Actions";
    const actions = [
      { label: isCn ? "新建作品" : "New artwork", href: "/manager/artwork/create", group: acts },
      { label: isCn ? "批量编辑作品" : "Batch edit artwork", href: "/manager/artwork/batch_edit", group: acts },
      { label: isCn ? "Excel 编辑" : "Excel edit", href: "/manager/artwork/excel", group: acts },
      { label: isCn ? "作品排序" : "Order artworks", href: "/manager/artwork/order", group: acts },
      { label: isCn ? "批量上传图片" : "Batch upload images", href: "/manager/image/batch_upload", group: acts },
      { label: isCn ? "站点信息" : "Site meta", href: "/manager/meta", group: acts },
      { label: isCn ? "表单设置" : "Form settings", href: "/manager/form-settings", group: acts },
      { label: isCn ? "字体设置" : "Typography", href: "/manager/typography", group: acts },
    ];
    const pages = [];
    try {
      const sections = getManagerSections(isCn, meta?.menu) || [];
      for (const s of sections) {
        const title = s?.title || "";
        for (const it of s?.items || []) {
          const label = it?.label || it?.title || it?.name || "";
          const href = it?.href;
          if (href && label) pages.push({ label, href, group: title });
        }
      }
    } catch { /* menu unavailable -> actions only */ }
    // de-dup by href
    const seen = new Set();
    const all = [...actions, ...pages].filter((it) => {
      if (seen.has(it.href)) return false;
      seen.add(it.href);
      return true;
    });
    return all;
  }, [isCn, meta]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) => String(it.label || "").toLowerCase().includes(q) || String(it.group || "").toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) { setQuery(""); setSel(0); setTimeout(() => inputRef.current && inputRef.current.focus(), 0); }
  }, [open]);

  const go = useCallback((href) => { if (href) { setOpen(false); router.push(href); } }, [router]);

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{ position: "fixed", inset: 0, zIndex: 4000, background: "rgba(10,10,10,.45)", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "16vh" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: "min(600px, 92vw)", background: "var(--color-bg)", color: "var(--color-fg)", border: "1px solid var(--color-fg)", boxShadow: "0 24px 70px rgba(0,0,0,.35)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "15px 16px", borderBottom: "1px solid var(--hairline)" }}>
          <Search size={16} style={{ opacity: 0.6 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, filtered.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              else if (e.key === "Enter") { const it = filtered[sel]; if (it) go(it.href); }
              else if (e.key === "Escape") setOpen(false);
            }}
            placeholder={isCn ? "搜索页面或动作…" : "Search pages or actions…"}
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", color: "var(--color-fg)", fontSize: "16px", fontFamily: "inherit" }}
          />
          <kbd style={{ fontSize: "11px", opacity: 0.5, fontFamily: "monospace", whiteSpace: "nowrap" }}>{isCn ? "Esc 关闭" : "Esc"}</kbd>
        </div>
        <div style={{ maxHeight: "380px", overflow: "auto", padding: "6px" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "18px", opacity: 0.6, fontSize: "13px" }}>{isCn ? "没有匹配结果" : "No matches"}</div>
          ) : filtered.slice(0, 50).map((it, i) => (
            <button
              key={it.href + "|" + it.label}
              type="button"
              onMouseEnter={() => setSel(i)}
              onClick={() => go(it.href)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "10px 12px", textAlign: "left", cursor: "pointer", background: i === sel ? "var(--color-fg)" : "transparent", color: i === sel ? "var(--color-bg)" : "var(--color-fg)", border: "none", fontFamily: "inherit", fontSize: "14px" }}
            >
              <span style={{ opacity: 0.55, fontSize: "12px", minWidth: "64px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.group}</span>
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.label}</span>
              {i === sel ? <ArrowRight size={14} style={{ flex: "0 0 auto" }} /> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
