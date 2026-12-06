"use client";

/**
 * NavSearchPanel — the search overlay of the public navigation.
 *
 * Extracted from MainNav so that file stays small enough to keep its whole
 * NAV_CONFIG next to the component that uses it. Everything visual still comes
 * from that config: MainNav passes it down as the `config` prop.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { slugify } from "@/utils/stringUtils";
import { motion, AnimatePresence } from "framer-motion";

// Same thin magnifier the nav uses (kept local so this panel is self-contained).
function ThinSearchIcon({ size, stroke }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
      style={{ display: "block" }}>
      <circle cx="10.5" cy="10.5" r="7" />
      <line x1="15.8" y1="15.8" x2="21" y2="21" />
    </svg>
  );
}

// Minimal top-anchored search overlay. Loads the artwork list once on first
// open, filters client-side, and routes to the artwork detail page on pick.
export default function NavSearchPanel({ open, onClose, isCn, fontFamily, config }) {
  const { SEARCH, DRAWER } = config;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(null); // null → not fetched yet
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const fetchedRef = useRef(false);

  // Focus + Esc-to-close + reset whenever the overlay opens.
  useEffect(() => {
    if (!open) return undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear query on close
    setQuery("");
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Lazy-load the searchable list the first time it opens.
  useEffect(() => {
    if (!open || fetchedRef.current) return undefined;
    fetchedRef.current = true;
    let cancelled = false;
    setLoading(true);
    fetch(SEARCH.API, { cache: "no-store" })
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setItems(list);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, SEARCH.API]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !items) return [];
    const targetLang = isCn ? "CN" : "EN";
    return items
      .filter((it) => {
        if (!it) return false;
        const lang = (it.language || "").toUpperCase();
        if (lang && lang !== targetLang) return false;
        return (it.title || "").toLowerCase().includes(q);
      })
      .slice(0, SEARCH.MAX_RESULTS);
  }, [query, items, isCn, SEARCH.MAX_RESULTS]);

  const goTo = useCallback(
    (it) => {
      if (!it) return;
      onClose();
      router.push(`${SEARCH.BASE_HREF}/${slugify(it.title)}`);
    },
    [onClose, router, SEARCH.BASE_HREF]
  );

  const onInputKeyDown = (e) => {
    if (e.key === "Enter") goTo(results[0]);
  };

  const text = "var(--color-fg)";
  const bg = "var(--color-bg)";
  const line = "var(--hairline)";
  const muted = "var(--color-muted)";
  const accentColor = SEARCH.ACCENT.COLOR ?? text;
  const ruleColor = SEARCH.RULE_COLOR ?? "var(--color-border)";
  const showHint = !!query.trim();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: SEARCH.ANIM_DURATION }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: DRAWER.Z_INDEX - DRAWER.BACKDROP_Z_OFFSET,
              backgroundColor: DRAWER.BACKDROP_COLOR,
            }}
          />

          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ type: "tween", duration: SEARCH.ANIM_DURATION, ease: "easeOut" }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              zIndex: DRAWER.Z_INDEX,
              backgroundColor: bg,
              borderBottom: `1px solid ${line}`,
              padding: SEARCH.PANEL_PADDING,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: SEARCH.PANEL_SHADOW,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: SEARCH.ICON_GAP,
                width: "100%",
                maxWidth: SEARCH.PANEL_MAX_WIDTH,
                margin: "0 auto",
                borderBottom: `${SEARCH.RULE_WIDTH} solid ${ruleColor}`,
              }}
            >
              {/* Field: leading vertical rule + input */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: SEARCH.ACCENT.GAP,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <span
                  aria-hidden
                  style={{
                    width: SEARCH.ACCENT.WIDTH,
                    height: SEARCH.ACCENT.HEIGHT,
                    background: accentColor,
                    flexShrink: 0,
                  }}
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onInputKeyDown}
                  placeholder={isCn ? SEARCH.PLACEHOLDER_CN : SEARCH.PLACEHOLDER_EN}
                  aria-label={isCn ? SEARCH.PLACEHOLDER_CN : SEARCH.PLACEHOLDER_EN}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    color: text,
                    fontFamily,
                    fontSize: SEARCH.INPUT_FONT_SIZE,
                    letterSpacing: SEARCH.INPUT_LETTER_SPACING,
                    padding: "10px 0",
                  }}
                />
              </div>

              {/* Search + close, grouped on the right */}
              <button
                type="button"
                onClick={() => goTo(results[0])}
                aria-label={isCn ? SEARCH.PLACEHOLDER_CN : SEARCH.PLACEHOLDER_EN}
                style={{
                  background: "none",
                  border: "none",
                  padding: 4,
                  margin: 0,
                  cursor: "pointer",
                  color: text,
                  lineHeight: 0,
                  flexShrink: 0,
                }}
              >
                <ThinSearchIcon size={SEARCH.ICON_SIZE} stroke={config.ACTIONS.ICON.STROKE} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={isCn ? "关闭" : "Close"}
                style={{
                  background: "none",
                  border: "none",
                  padding: 4,
                  margin: 0,
                  cursor: "pointer",
                  color: muted,
                  fontFamily,
                  fontSize: "var(--icon-lg)",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            {/* Results / states */}
            <div
              style={{
                width: "100%",
                maxWidth: SEARCH.PANEL_MAX_WIDTH,
                margin: "0 auto",
              }}
            >
              {showHint && loading && (
                <div style={{ color: muted, fontFamily, fontSize: SEARCH.RESULT_FONT_SIZE, padding: SEARCH.RESULT_PADDING }}>
                  {isCn ? SEARCH.LOADING_CN : SEARCH.LOADING_EN}
                </div>
              )}

              {showHint && !loading && results.length === 0 && (
                <div style={{ color: muted, fontFamily, fontSize: SEARCH.RESULT_FONT_SIZE, padding: SEARCH.RESULT_PADDING }}>
                  {isCn ? SEARCH.NO_RESULTS_CN : SEARCH.NO_RESULTS_EN}
                </div>
              )}

              {results.map((it, i) => (
                <Link
                  key={it._id || it.id || `${it.title}-${i}`}
                  href={`${SEARCH.BASE_HREF}/${slugify(it.title)}`}
                  onClick={onClose}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 16,
                    textDecoration: "none",
                    color: text,
                    fontFamily,
                    fontSize: SEARCH.RESULT_FONT_SIZE,
                    padding: SEARCH.RESULT_PADDING,
                    borderTop: i === 0 ? "none" : `1px solid ${line}`,
                  }}
                >
                  <span style={{ minWidth: 0 }}>{it.title}</span>
                  <span style={{ color: muted, flexShrink: 0 }}>{it.year || ""}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
