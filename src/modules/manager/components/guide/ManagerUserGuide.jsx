"use client";

import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Boxes,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  FileEdit,
  Globe,
  Grid3x3,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Layers,
  Lightbulb,
  Link2,
  ListOrdered,
  PencilRuler,
  RefreshCw,
  Search,
  Table2,
  Tag,
  User,
  Video,
  X,
} from "lucide-react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import useFont from '@/hooks/useFont';
import GUIDE from "@/data/manager_user_guide_doc.json";
import CONTEXTS from "@/data/manager_guide_contexts.json";
import { usePathname } from "next/navigation";
import { tip } from "@/utils/managerTooltip";
import BackButton from "@/components/buttons/BackButton";

/**
 * ManagerUserGuide — the in-app documentation panel.
 *
 * A small tab pinned to the right edge (top: 100px) opens a professional
 * two-column document: a narrow outline on the left (click a chapter to switch
 * the page) and the chapter content on the right. On mobile it becomes a
 * full-screen sheet that first shows the outline, then the chapter with a
 * back button.
 *
 * All copy lives in `src/data/manager_user_guide_doc.json` (bilingual).
 */

const SECTION_ICONS = {
  book: BookOpen,
  layers: Layers,
  edit: FileEdit,
  image: ImageIcon,
  sort: ListOrdered,
  grid: Grid3x3,
  link: Link2,
  tag: Tag,
  table: Table2,
  check: CheckCircle2,
  help: HelpCircle,
  boxes: Boxes,
  ruler: PencilRuler,
  search: Search,
  globe: Globe,
  calendar: Calendar,
  user: User,
  video: Video,
  refresh: RefreshCw,
};

const TONE = {
  tip: { icon: Lightbulb, label: { en: "Tip", cn: "提示" } },
  info: { icon: Info, label: { en: "Note", cn: "说明" } },
  warning: { icon: AlertTriangle, label: { en: "Careful", cn: "注意" } },
};

/** `{ en, cn } | string` → plain string for the active language. */
const pick = (value, isCn) => {
  if (value == null) return "";
  if (typeof value !== "object") return String(value);
  return String((isCn ? value.cn ?? value.CN : value.en ?? value.EN) ?? "");
};

export default function ManagerUserGuide() {
  const { isCn } = useContext(LanguageContext);
  const { isMobile, isTablet } = useContext(DeviceContext);
  const { fontFamily, labelFontFamily } = useFont();
  const pathname = usePathname() || "";

  const [open, setOpen] = useState(false);
  // Align the edge tab with the page's action row (set by ManagerCollectionLayout's
  // `data-guide-anchor` element) instead of a hard-coded offset.
  const [guideTabTop, setGuideTabTop] = useState(100);
  useEffect(() => {
    const place = () => {
      const anchor = document.querySelector('[data-guide-anchor="toolbar"]');
      if (anchor) setGuideTabTop(Math.max(72, Math.round(anchor.getBoundingClientRect().top)));
    };
    place();
    window.addEventListener("resize", place);
    const t = setTimeout(place, 400);
    return () => {
      window.removeEventListener("resize", place);
      clearTimeout(t);
    };
  }, []);
  const [activeId, setActiveId] = useState(GUIDE.sections?.[0]?.id || "");
  const [showOutline, setShowOutline] = useState(true);
  const [query, setQuery] = useState("");
  // Guide scope: "page" = this page's related chapters, "full" = every chapter.
  const [scope, setScope] = useState("page");
  // Collapsible outline parts (Getting started / Content / Settings / Help).
  const [collapsedParts, setCollapsedParts] = useState(() => new Set());
  const togglePart = useCallback((id) => {
    setCollapsedParts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  // Restore the last chapter the user read (client-only; safe after mount).
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mgr-guide-chapter");
      if (saved && (GUIDE.sections || []).some((s) => s.id === saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restore last-read chapter on mount
        setActiveId(saved);
      }
    } catch { /* ignore */ }
  }, []);

  const sections = useMemo(
    () => (Array.isArray(GUIDE.sections) ? GUIDE.sections : []),
    []
  );
  const parts = useMemo(() => (Array.isArray(GUIDE.parts) ? GUIDE.parts : []), []);

  // Current manager page -> its contextual guide config (longest route wins).
  const context = useMemo(() => {
    const list = Array.isArray(CONTEXTS.contexts) ? CONTEXTS.contexts : [];
    // 1) Pattern contexts (sub-pages: /batch_edit, /order, /create…) win first.
    for (const c of list) {
      if (!c.match) continue;
      try {
        if (new RegExp(c.match).test(pathname)) return c;
      } catch { /* bad regex: ignore */ }
    }
    // 2) Then the longest matching route prefix (e.g. /manager/about).
    return (
      list
        .filter((c) => c.route && (pathname === c.route || pathname.startsWith(c.route + "/")))
        .sort((a, b) => b.route.length - a.route.length)[0] || null
    );
  }, [pathname]);

  const isPageScope = scope === "page" && Boolean(context);

  // A synthetic "This page" card: intro + tips for the current page.
  const pageCard = useMemo(() => {
    if (!context) return null;
    return {
      id: "__page",
      group: "__page",
      icon: "book",
      title: context.label,
      summary: context.intro,
      blocks: [
        { type: "paragraph", text: context.intro },
        ...(context.screenshot
          ? [{ type: "image", src: context.screenshot, alt: context.label, caption: null, maxWidth: 760 }]
          : []),
        ...((context.tips || []).length ? [{ type: "list", items: context.tips }] : []),
      ],
    };
  }, [context]);

  const scopedSections = useMemo(() => {
    if (!isPageScope) return sections;
    const related = sections.filter((s) => (context.sections || []).includes(s.id));
    return pageCard ? [pageCard, ...related] : related;
  }, [isPageScope, sections, context, pageCard]);

  const scopedParts = useMemo(
    () =>
      isPageScope
        ? [{ id: "__page", title: { en: "This page", cn: "本页" } }, ...parts]
        : parts,
    [isPageScope, parts]
  );

  const active = useMemo(
    () => scopedSections.find((s) => s.id === activeId) || scopedSections[0] || null,
    [scopedSections, activeId]
  );

  // Search across chapter titles, summaries and every block, in both languages.
  const needle = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!needle) return scopedSections;
    return scopedSections.filter((section) => {
      const haystack = [
        pick(section.title, true),
        pick(section.title, false),
        pick(section.summary, true),
        pick(section.summary, false),
        ...(section.blocks || []).flatMap((block) => [
          pick(block.text, true),
          pick(block.text, false),
          pick(block.caption, true),
          pick(block.caption, false),
          ...(block.items || []).flatMap((i) => [pick(i, true), pick(i, false)]),
          ...(block.rows || []).flatMap((row) =>
            Array.isArray(row)
              ? row.flatMap((c) => [pick(c, true), pick(c, false)])
              : [pick(row.k, true), pick(row.k, false), pick(row.v, true), pick(row.v, false)]
          ),
          ...(block.head || []).flatMap((c) => [pick(c, true), pick(c, false)]),
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [scopedSections, needle]);

  // Outline grouped by part (skipped while searching).
  const outline = useMemo(() => {
    if (needle) return [{ id: "__matches", title: null, sections: matches }];
    if (!scopedParts.length) return [{ id: "__all", title: null, sections: scopedSections }];
    return scopedParts
      .map((part) => ({
        ...part,
        sections: scopedSections.filter((s) => s.group === part.id),
      }))
      .filter((p) => p.sections.length);
  }, [scopedParts, scopedSections, matches, needle]);

  const compact = Boolean(isMobile || isTablet);

  const close = useCallback(() => setOpen(false), []);
  const openGuide = useCallback(() => {
    // One button -> this page's contextual guide, starting on the page card
    // (so the screenshot matches the page you are on). Toggle to full inside.
    if (context) { setScope("page"); setActiveId("__page"); }
    setOpen(true);
    setShowOutline(compact);
  }, [compact, context]);

  // Each page gets its own guide: reset to "This page" when the route changes.
  useEffect(() => {
    if (context) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset scope/active on route change
      setScope("page");
      setActiveId("__page");
    }
  }, [context]);
  // Esc closes the panel.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // External trigger (e.g. an empty-state "View guide" button) opens the panel.
  useEffect(() => {
    const onOpen = () => { setOpen(true); setShowOutline(true); };
    window.addEventListener("open-manager-guide", onOpen);
    return () => window.removeEventListener("open-manager-guide", onOpen);
  }, []);

  const selectSection = useCallback(
    (id) => {
      setActiveId(id);
      try { localStorage.setItem("mgr-guide-chapter", id); } catch { /* ignore */ }
      if (compact) setShowOutline(false);
    },
    [compact]
  );

  if (!sections.length) return null;

  const navIndex = sections.findIndex((s) => s.id === active?.id);
  const prevSection = navIndex > 0 ? sections[navIndex - 1] : null;
  const nextSection =
    navIndex >= 0 && navIndex < sections.length - 1 ? sections[navIndex + 1] : null;
  const navBtnStyle = {
    fontFamily,
    fontSize: "var(--font-size-sm)",
    color: "var(--color-fg)",
    background: "transparent",
    border: "none",
    padding: "4px 2px",
    cursor: "pointer",
    maxWidth: "44%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  };

  const textColor = "var(--color-fg)";
  const muted = "var(--fg-55)";
  const hairline = "1px solid var(--hairline)";
  const border = "1px solid var(--color-fg)";

  // ── Block renderers ─────────────────────────────────────────────────────
  const renderBlock = (block, index) => {
    const key = `${block.type}-${index}`;

    switch (block.type) {
      case "paragraph":
        return (
          <p
            key={key}
            style={{
              margin: "0 0 14px",
              fontSize: "var(--font-size-base)",
              lineHeight: 1.75,
              color: "var(--fg-80)",
              fontFamily,
            }}
          >
            {pick(block.text, isCn)}
          </p>
        );

      case "list":
        return (
          <ul
            key={key}
            style={{
              margin: "0 0 16px",
              padding: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "9px",
            }}
          >
            {(block.items || []).map((item, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  gap: "10px",
                  fontSize: "var(--font-size-base)",
                  lineHeight: 1.7,
                  color: "var(--fg-80)",
                  fontFamily,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "0 0 auto",
                    width: "5px",
                    height: "5px",
                    marginTop: "10px",
                    borderRadius: "50%",
                    background: "var(--color-fg)",
                  }}
                />
                <span>{pick(item, isCn)}</span>
              </li>
            ))}
          </ul>
        );

      case "steps":
        return (
          <ol
            key={key}
            style={{
              margin: "0 0 16px",
              padding: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              counterReset: "mgr-step",
            }}
          >
            {(block.items || []).map((item, i) => (
              <li
                key={i}
                style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}
              >
                <span
                  style={{
                    flex: "0 0 auto",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    border,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "var(--font-size-sm)",
                    fontWeight: 600,
                    fontFamily,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  style={{
                    fontSize: "var(--font-size-base)",
                    lineHeight: 1.7,
                    color: "var(--fg-80)",
                    fontFamily,
                    paddingTop: "1px",
                  }}
                >
                  {pick(item, isCn)}
                </span>
              </li>
            ))}
          </ol>
        );

      case "kv":
        return (
          <div
            key={key}
            style={{ display: "flex", flexDirection: "column", margin: "0 0 16px" }}
          >
            {(block.rows || []).map((row, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "16px",
                  padding: "10px 0",
                  borderTop: i === 0 ? "none" : hairline,
                }}
              >
                <span
                  style={{
                    flex: "0 0 168px",
                    fontSize: "var(--font-size-fine)",
                    fontWeight: 600,
                    fontFamily: labelFontFamily,
                    color: textColor,
                  }}
                >
                  {pick(row.k, isCn)}
                </span>
                <span
                  style={{
                    flex: "1 1 auto",
                    minWidth: 0,
                    fontSize: "var(--font-size-base)",
                    lineHeight: 1.7,
                    color: "var(--fg-80)",
                    fontFamily,
                  }}
                >
                  {pick(row.v, isCn)}
                </span>
              </div>
            ))}
          </div>
        );

      case "image":
        return (
          <figure key={key} style={{ margin: "0 0 18px" }}>
            <a
              href={block.src}
              target="_blank"
              rel="noreferrer"
              style={{ display: "block" }}
            >
              <img
                src={block.src}
                alt={pick(block.alt, isCn)}
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: block.maxWidth ? `${block.maxWidth}px` : "100%",
                  height: "auto",
                  border: "1px solid var(--hairline)",
                  background: "var(--color-bg)",
                }}
              />
            </a>
            {block.caption ? (
              <figcaption
                style={{
                  marginTop: "7px",
                  fontSize: "var(--font-size-xs-plus)",
                  lineHeight: 1.6,
                  color: muted,
                  fontFamily,
                }}
              >
                {pick(block.caption, isCn)}
              </figcaption>
            ) : null}
          </figure>
        );

      case "table":
        return (
          <div key={key} style={{ overflowX: "auto", margin: "0 0 16px" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontFamily,
                fontSize: "var(--font-size-fine-plus)",
              }}
            >
              <thead>
                <tr>
                  {(block.head || []).map((cell, i) => (
                    <th
                      key={i}
                      style={{
                        textAlign: "left",
                        padding: "9px 12px",
                        borderBottom: "1px solid var(--fg-35)",
                        fontSize: "var(--font-size-sm)",
                        letterSpacing: ".04em",
                        textTransform: "uppercase",
                        color: muted,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {pick(cell, isCn)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(block.rows || []).map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td
                        key={c}
                        style={{
                          padding: "10px 12px",
                          borderBottom: hairline,
                          color: "var(--fg-80)",
                          lineHeight: 1.6,
                          verticalAlign: "top",
                        }}
                      >
                        {pick(cell, isCn)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "note": {
        const tone = TONE[block.tone] || TONE.info;
        const Icon = tone.icon;
        return (
          <div
            key={key}
            style={{
              display: "flex",
              gap: "10px",
              padding: "12px 14px",
              border: hairline,
              borderLeft: "2px solid var(--color-fg)",
              borderRadius: "8px",
              margin: "0 0 16px",
              background: "var(--color-bg)",
            }}
          >
            <Icon size={15} style={{ flex: "0 0 auto", marginTop: "2px" }} />
            <span
              style={{
                fontSize: "var(--font-size-fine-plus)",
                lineHeight: 1.7,
                color: "var(--fg-80)",
                fontFamily,
              }}
            >
              <strong style={{ fontWeight: 600 }}>
                {pick(tone.label, isCn)}:{" "}
              </strong>
              {pick(block.text, isCn)}
            </span>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <>
      <style>{`
        .mgr-guide-tab { transition: transform .18s ease, background .18s ease; }
        .mgr-guide-tab:hover { transform: translateX(-3px); }
        .mgr-guide-row {
          position: relative;
          background: transparent;
          transition: font-weight .18s ease;
        }
        .mgr-guide-row:hover { background: transparent; font-weight: 650; }
        /* Hover: black rule grows out of the centre, under the label. */
        .mgr-guide-row-label {
          position: relative;
          display: inline-block;
        }
        .mgr-guide-row-label::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -4px;
          height: 2px;
          background: var(--color-fg);
          transform: scaleX(0);
          transform-origin: center center;
          transition: transform .32s cubic-bezier(.22, 1, .36, 1);
          pointer-events: none;
        }
        .mgr-guide-row:hover .mgr-guide-row-label::after,
        .mgr-guide-row:focus-visible .mgr-guide-row-label::after {
          transform: scaleX(1);
        }
 /* Close — no box, heavy on hover, half turn. */
        .mgr-guide-close {
          transition: transform .45s cubic-bezier(.4, 0, .2, 1);
        }
        .mgr-guide-close:hover { transform: rotate(180deg); }
        .mgr-guide-close:hover svg { stroke-width: 2.8; }
      `}</style>

      {/* Floating tab — right edge, 100px from the top, vertical label */}
      <div
        style={{
          position: "fixed",
          top: guideTabTop,
          right: 0,
          zIndex: 1200,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "6px",
        }}
      >
      <button
        type="button"
        className="mgr-guide-tab"
        onClick={openGuide}
        data-tip={tip("guide", isCn)}
        aria-label={pick(GUIDE.title, isCn)}
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          padding: "12px 9px 14px",
          border: "1px solid currentColor",
          borderRight: "none",
          borderRadius: "10px 0 0 10px",
          background: "var(--background-primary)",
          color: "var(--color-fg)",
          cursor: "pointer",
          fontFamily,
          fontSize: "var(--font-size-sm-plus)",
          fontWeight: 500,
          boxShadow: "none",
          lineHeight: 1,
        }}
      >
        <BookOpen size={15} />
        <span
          style={{
            // Vertical label (like a bookmark tab): CJK stays upright,
            // Latin glyphs rotate — set on the text only so the icon and
            // layout stay horizontal.
            writingMode: "vertical-rl",
            textOrientation: "mixed",
            letterSpacing: ".1em",
          }}
        >
          {pick(GUIDE.badge, isCn)}
        </span>
      </button>

      </div>

      {open && (
        <div
          onClick={close}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1400,
            background: "var(--fg-35)",
            display: "flex",
            alignItems: compact ? "stretch" : "center",
            justifyContent: "center",
            padding: compact ? 0 : "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: "flex",
              flexDirection: compact && showOutline ? "column" : "row",
              width: compact ? "100%" : "min(1120px, 94vw)",
              height: compact ? "100%" : "min(760px, 88vh)",
              background: "var(--color-bg)",
              border: compact ? "none" : border,
              borderRadius: compact ? 0 : "14px",
              overflow: "hidden",
              fontFamily,
            }}
          >
            {/* ── Outline column ─────────────────────────────────────────── */}
            {(!compact || showOutline) && (
              <aside
                style={{
                  flex: compact ? "1 1 auto" : "0 0 268px",
                  width: compact ? "100%" : "268px",
                  borderRight: compact ? "none" : hairline,
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                }}
              >
                <div
                  style={{
                    padding: "20px 20px 14px",
                    borderBottom: hairline,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: "var(--font-size-md-plus)",
                          fontWeight: 700,
                          letterSpacing: ".01em",
                          marginBottom: "6px",
                        }}
                      >
                        {pick(GUIDE.title, isCn)}
                      </div>
                      <div
                        style={{
                          fontSize: "var(--font-size-sm)",
                          lineHeight: 1.6,
                          color: muted,
                        }}
                      >
                        {pick(GUIDE.subtitle, isCn)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="mgr-guide-close"
                      onClick={close}
                      aria-label={isCn ? "关闭" : "Close"}
                      style={{
                        flex: "0 0 auto",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "40px",
                        height: "40px",
                        marginRight: "-6px",
                        border: "none",
                        borderRadius: 0,
                        background: "transparent",
                        color: "var(--color-fg)",
                        cursor: "pointer",
                      }}
                    >
                      <X size={26} strokeWidth={2} />
                    </button>
                  </div>
                </div>

                <nav
                  style={{
                    flex: "1 1 auto",
                    overflowY: "auto",
                    padding: "10px 8px 16px",
                    minHeight: 0,
                  }}
                >
                  {/* Search */}
                  <div style={{ padding: "0 6px 10px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        border: hairline,
                        borderRadius: "8px",
                        padding: "7px 10px",
                      }}
                    >
                      <Search size={13} style={{ opacity: 0.55, flex: "0 0 auto" }} />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={pick(GUIDE.searchPlaceholder, isCn)}
                        aria-label={pick(GUIDE.searchPlaceholder, isCn)}
                        style={{
                          flex: "1 1 auto",
                          minWidth: 0,
                          border: "none",
                          outline: "none",
                          background: "transparent",
                          color: "var(--color-fg)",
                          fontFamily,
                          fontSize: "var(--font-size-sm-plus)",
                        }}
                      />
                      {query ? (
                        <button
                          type="button"
                          onClick={() => setQuery("")}
                          aria-label={isCn ? "清除" : "Clear"}
                          style={{
                            flex: "0 0 auto",
                            display: "inline-flex",
                            alignItems: "center",
                            border: "none",
                            background: "transparent",
                            color: "var(--color-fg)",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          <X size={12} />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {context ? (
                    <div style={{ display: "flex", gap: "6px", padding: "0 6px 10px" }}>
                      <button
                        type="button"
                        onClick={() => { setScope("page"); setActiveId("__page"); }}
                        style={{ flex: 1, padding: "6px 8px", fontSize: "var(--font-size-xs)", fontFamily, cursor: "pointer", border: "1px solid var(--color-fg)", background: scope === "page" ? "var(--color-fg)" : "transparent", color: scope === "page" ? "var(--color-bg)" : "var(--color-fg)" }}
                      >
                        {isCn ? "本页" : "This page"}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setScope("full"); if (activeId === "__page") setActiveId(sections[0]?.id || ""); }}
                        style={{ flex: 1, padding: "6px 8px", fontSize: "var(--font-size-xs)", fontFamily, cursor: "pointer", border: "1px solid var(--color-fg)", background: scope === "full" ? "var(--color-fg)" : "transparent", color: scope === "full" ? "var(--color-bg)" : "var(--color-fg)" }}
                      >
                        {isCn ? "完整指南" : "Full guide"}
                      </button>
                    </div>
                  ) : null}

                  {outline.map((group) => (
                    <div key={group.id} style={{ marginBottom: "18px" }}>
                      {group.title ? (
                        <button
                          type="button"
                          onClick={() => togglePart(group.id)}
                          aria-expanded={!collapsedParts.has(group.id)}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                            padding: "14px 12px 8px",
                            marginBottom: "6px",
                            fontSize: "var(--font-size-xs)",
                            letterSpacing: ".14em",
                            textTransform: "uppercase",
                            color: "var(--color-fg)",
                            fontWeight: 800,
                            border: "none",
                            borderBottom: "2px solid var(--color-fg)",
                            background: "transparent",
                            cursor: "pointer",
                            fontFamily,
                            textAlign: "left",
                          }}
                        >
                          <span>{pick(group.title, isCn)}</span>
                          <ChevronLeft
                            size={13}
                            style={{
                              flex: "0 0 auto",
                              transform: collapsedParts.has(group.id) ? "rotate(180deg)" : "rotate(-90deg)",
                              transition: "transform .2s ease",
                              opacity: 0.7,
                            }}
                          />
                        </button>
                      ) : null}

                      {(!group.title || !collapsedParts.has(group.id)) && group.sections.map((section) => {
                        const Icon = SECTION_ICONS[section.icon] || BookOpen;
                        const isActive = section.id === active?.id;
                        return (
                          <button
                            key={section.id}
                            type="button"
                            className="mgr-guide-row"
                            onClick={() => selectSection(section.id)}
                            style={{
                              width: "100%",
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              padding: "9px 12px",
                              marginBottom: "2px",
                              border: "none",
                              borderLeft: isActive
                                ? "2px solid var(--color-fg)"
                                : "2px solid transparent",
                              borderRadius: "0 8px 8px 0",
                              background: "var(--color-bg)",
                              color: "var(--color-fg)",
                              cursor: "pointer",
                              textAlign: "left",
                              fontFamily,
                              fontSize: "var(--font-size-fine)",
                              fontWeight: isActive ? 600 : 450,
                            }}
                          >
                            <Icon
                              size={14}
                              style={{ flex: "0 0 auto", opacity: isActive ? 1 : 0.6 }}
                            />
                            <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                              {/* Inner inline-block: the hover rule hugs the
                                  text, while the outer span keeps the chevron
                                  pinned right. */}
                              <span className="mgr-guide-row-label">
                                {pick(section.title, isCn)}
                              </span>
                            </span>
                            <ChevronLeft
                              size={13}
                              style={{
                                flex: "0 0 auto",
                                transform: "rotate(180deg)",
                                opacity: isActive ? 0.9 : 0.25,
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  ))}

                  {!matches.length ? (
                    <div
                      style={{
                        padding: "18px 12px",
                        fontSize: "var(--font-size-sm-plus)",
                        color: muted,
                        fontFamily,
                      }}
                    >
                      {pick(GUIDE.noResults, isCn)}
                    </div>
                  ) : null}
                </nav>

                <div
                  style={{
                    padding: "12px 20px 16px",
                    borderTop: hairline,
                    fontSize: "var(--font-size-xs-plus)",
                    color: muted,
                  }}
                >
                  {isCn ? "更新于" : "Updated"} {GUIDE.updated}
                </div>
              </aside>
            )}

            {/* ── Content column ────────────────────────────────────────── */}
            {(!compact || !showOutline) && (
              <section
                style={{
                  flex: "1 1 auto",
                  minWidth: 0,
                  minHeight: 0,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <header
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "18px 28px 14px",
                    borderBottom: hairline,
                  }}
                >
                  {/* Detail page: the app's standard line back button (no
                      “Outline” pill, no border). */}
                  {compact && (
                    <BackButton onClick={() => setShowOutline(true)} />
                  )}
                  <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: "var(--font-size-lg-plus)",
                        fontWeight: 700,
                        letterSpacing: ".01em",
                      }}
                    >
                      {pick(active?.title, isCn)}
                    </h2>
                    {active?.summary && (
                      <p
                        style={{
                          margin: "5px 0 0",
                          fontSize: "var(--font-size-sm-plus)",
                          lineHeight: 1.6,
                          color: muted,
                        }}
                      >
                        {pick(active.summary, isCn)}
                      </p>
                    )}
                  </div>
                  {/* Every chapter (desktop or compact) keeps the  pinned
                      top-right. */}
                  {(
                    <button
                      type="button"
                      className="mgr-guide-close"
                      onClick={close}
                      aria-label={isCn ? "关闭" : "Close"}
                      style={{
                        flex: "0 0 auto",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "40px",
                        height: "40px",
                        marginRight: "-8px",
                        border: "none",
                        borderRadius: 0,
                        background: "transparent",
                        color: "var(--color-fg)",
                        cursor: "pointer",
                      }}
                    >
                      <X size={26} strokeWidth={2} />
                    </button>
                  )}
                </header>

                <div
                  style={{
                    flex: "1 1 auto",
                    overflowY: "auto",
                    padding: isMobile ? "56px 24px 40px" : compact ? "56px 56px 40px" : "60px 60px 44px",
                    minHeight: 0,
                  }}
                >
                  {(active?.blocks || []).map(renderBlock)}
                </div>
                {prevSection || nextSection ? (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      padding: isMobile ? "12px 24px" : "14px 60px",
                      borderTop: hairline,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => prevSection && selectSection(prevSection.id)}
                      disabled={!prevSection}
                      style={{ ...navBtnStyle, visibility: prevSection ? "visible" : "hidden" }}
                    >
                      ← {prevSection ? pick(prevSection.title, isCn) : ""}
                    </button>
                    <button
                      type="button"
                      onClick={() => nextSection && selectSection(nextSection.id)}
                      disabled={!nextSection}
                      style={{ ...navBtnStyle, marginLeft: "auto", textAlign: "right", visibility: nextSection ? "visible" : "hidden" }}
                    >
                      {nextSection ? pick(nextSection.title, isCn) : ""} →
                    </button>
                  </div>
                ) : null}
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
}
